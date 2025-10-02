// src/app/(dashboard)/my-programs/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { ProgramCard } from "@/components/programs/ProgramCard";
import { api } from "@/lib/api";
import { GymProgram } from "@/types/models";

// Extended UserGymProgram interface to match backend DTO
interface UserGymProgramExtended {
  id: number;
  userId: number;
  programId: number;
  purchaseDate: string;
  expiryDate: string;
  status: "ACTIVE" | "COMPLETED" | "EXPIRED" | "CANCELLED";
  lastWatchedSessionId?: number;
  progress?: number;
  program: GymProgram; // The backend includes the full program object
  createdAt: string;
  updatedAt: string;
}
import {
  Plus,
  Search,
  Filter,
  Dumbbell,
  TrendingUp,
  Edit,
  Eye,
  CheckCircle,
  Clock,
  XCircle,
} from "lucide-react";
import { toast } from "react-toastify";
import Link from "next/link";

export default function MyProgramsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);

  // For trainers - programs they created
  const [createdPrograms, setCreatedPrograms] = useState<GymProgram[]>([]);
  const [filteredCreatedPrograms, setFilteredCreatedPrograms] = useState<
    GymProgram[]
  >([]);

  // For users - programs they enrolled in
  const [enrolledPrograms, setEnrolledPrograms] = useState<
    UserGymProgramExtended[]
  >([]);
  const [filteredEnrolledPrograms, setFilteredEnrolledPrograms] = useState<
    UserGymProgramExtended[]
  >([]);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [difficultyFilter, setDifficultyFilter] = useState<string>("all");

  const isTrainer = user?.role === "TRAINER" || user?.role === "ADMIN";

  useEffect(() => {
    fetchPrograms();
  }, [user]);

  const fetchPrograms = async () => {
    if (!user) return;

    try {
      setIsLoading(true);

      if (isTrainer) {
        // Fetch programs created by trainer
        const response = await api.get<GymProgram[]>(
          `/api/gym/trainer/${user.id}/programs`
        );
        setCreatedPrograms(response.data);
        setFilteredCreatedPrograms(response.data);
      } else {
        // Fetch programs user is enrolled in
        const response = await api.get<UserGymProgramExtended[]>(
          "/api/gym/my-programs"
        );
        setEnrolledPrograms(response.data);
        setFilteredEnrolledPrograms(response.data);
      }
    } catch (error) {
      console.error("Error fetching programs:", error);
      toast.error("Failed to load programs");
    } finally {
      setIsLoading(false);
    }
  };

  // Filter programs for trainers
  useEffect(() => {
    if (!isTrainer) return;

    let filtered = [...createdPrograms];

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (program) =>
          program.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          program.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Status filter (active/inactive)
    if (statusFilter !== "all") {
      filtered = filtered.filter((program) =>
        statusFilter === "active" ? program.isActive : !program.isActive
      );
    }

    // Difficulty filter
    if (difficultyFilter !== "all") {
      filtered = filtered.filter(
        (program) => program.difficultyLevel === difficultyFilter.toUpperCase()
      );
    }

    setFilteredCreatedPrograms(filtered);
  }, [createdPrograms, searchQuery, statusFilter, difficultyFilter, isTrainer]);

  // Filter programs for regular users
  useEffect(() => {
    if (isTrainer) return;

    let filtered = [...enrolledPrograms];

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (program) =>
          program.program?.title
            .toLowerCase()
            .includes(searchQuery.toLowerCase()) ||
          program.program?.description
            ?.toLowerCase()
            .includes(searchQuery.toLowerCase())
      );
    }

    // Status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter(
        (program) => program.status === statusFilter.toUpperCase()
      );
    }

    // Difficulty filter
    if (difficultyFilter !== "all") {
      filtered = filtered.filter(
        (program) =>
          program.program?.difficultyLevel === difficultyFilter.toUpperCase()
      );
    }

    setFilteredEnrolledPrograms(filtered);
  }, [
    enrolledPrograms,
    searchQuery,
    statusFilter,
    difficultyFilter,
    isTrainer,
  ]);

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      ACTIVE: {
        label: "Active",
        variant: "default" as const,
        icon: CheckCircle,
      },
      COMPLETED: {
        label: "Completed",
        variant: "secondary" as const,
        icon: CheckCircle,
      },
      EXPIRED: {
        label: "Expired",
        variant: "destructive" as const,
        icon: XCircle,
      },
      CANCELLED: {
        label: "Cancelled",
        variant: "outline" as const,
        icon: XCircle,
      },
    };

    const config =
      statusConfig[status as keyof typeof statusConfig] || statusConfig.ACTIVE;
    const Icon = config.icon;

    return (
      <Badge variant={config.variant} className="gap-1">
        <Icon className="h-3 w-3" />
        {config.label}
      </Badge>
    );
  };

  const handleEditProgram = (programId: number) => {
    router.push(`/admin/programs/edit/${programId}`);
  };

  const handleViewProgram = (programId: number) => {
    router.push(`/programs/${programId}`);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">
            {isTrainer ? "My Programs" : "My Enrolled Programs"}
          </h1>
          <p className="text-muted-foreground">
            {isTrainer
              ? "Manage and track your created programs"
              : "View and continue your enrolled programs"}
          </p>
        </div>

        {isTrainer && (
          <Button asChild className="mt-4 md:mt-0">
            <Link href="/create-program">
              <Plus className="h-4 w-4 mr-2" />
              Create Program
            </Link>
          </Button>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Total Programs
            </CardTitle>
            <Dumbbell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {isTrainer ? createdPrograms.length : enrolledPrograms.length}
            </div>
          </CardContent>
        </Card>

        {isTrainer ? (
          <>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  Active Programs
                </CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {createdPrograms.filter((p) => p.isActive).length}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Enrollments
                </CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {createdPrograms.reduce(
                    (sum, p) => sum + (p.enrolledCount || 0),
                    0
                  )}
                </div>
              </CardContent>
            </Card>
          </>
        ) : (
          <>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  Active Programs
                </CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {enrolledPrograms.filter((p) => p.status === "ACTIVE").length}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Completed</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {
                    enrolledPrograms.filter((p) => p.status === "COMPLETED")
                      .length
                  }
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search programs..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-[200px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                {isTrainer ? (
                  <>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </>
                ) : (
                  <>
                    <SelectItem value="ACTIVE">Active</SelectItem>
                    <SelectItem value="COMPLETED">Completed</SelectItem>
                    <SelectItem value="EXPIRED">Expired</SelectItem>
                  </>
                )}
              </SelectContent>
            </Select>

            <Select
              value={difficultyFilter}
              onValueChange={setDifficultyFilter}
            >
              <SelectTrigger className="w-full md:w-[200px]">
                <SelectValue placeholder="Filter by difficulty" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Levels</SelectItem>
                <SelectItem value="beginner">Beginner</SelectItem>
                <SelectItem value="intermediate">Intermediate</SelectItem>
                <SelectItem value="advanced">Advanced</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Programs Grid */}
      {isTrainer ? (
        // Trainer view - programs they created
        filteredCreatedPrograms.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Dumbbell className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">No Programs Found</h3>
              <p className="text-muted-foreground mb-4">
                {createdPrograms.length === 0
                  ? "You haven't created any programs yet."
                  : "No programs match your search criteria."}
              </p>
              {createdPrograms.length === 0 && (
                <Button asChild>
                  <Link href="/create-program">
                    <Plus className="h-4 w-4 mr-2" />
                    Create Your First Program
                  </Link>
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCreatedPrograms.map((program) => (
              <Card
                key={program.id}
                className="group hover:shadow-lg transition-shadow"
              >
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <Badge
                      variant={program.isActive ? "default" : "secondary"}
                      className="mb-2"
                    >
                      {program.isActive ? "Active" : "Inactive"}
                    </Badge>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleViewProgram(program.id)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleEditProgram(program.id)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  <h3 className="text-xl font-semibold mb-2 line-clamp-2">
                    {program.title}
                  </h3>

                  <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                    {program.description}
                  </p>

                  <div className="flex flex-wrap gap-2 mb-4">
                    <Badge variant="outline">{program.difficultyLevel}</Badge>
                    <Badge variant="outline">{program.durationDays} days</Badge>
                    <Badge variant="outline">${program.price}</Badge>
                  </div>

                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>{program.enrolledCount || 0} enrolled</span>
                    <span>{program.totalSessions || 0} sessions</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )
      ) : // User view - programs they enrolled in
      filteredEnrolledPrograms.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Dumbbell className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">No Programs Found</h3>
            <p className="text-muted-foreground mb-4">
              {enrolledPrograms.length === 0
                ? "You haven't enrolled in any programs yet."
                : "No programs match your search criteria."}
            </p>
            {enrolledPrograms.length === 0 && (
              <Button asChild>
                <Link href="/programs">Browse Programs</Link>
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEnrolledPrograms.map((enrollment) => (
            <Card
              key={enrollment.id}
              className="group hover:shadow-lg transition-shadow"
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  {getStatusBadge(enrollment.status)}
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleViewProgram(enrollment.program.id)}
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                </div>

                <h3 className="text-xl font-semibold mb-2 line-clamp-2">
                  {enrollment.program.title}
                </h3>

                <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                  {enrollment.program.description}
                </p>

                <div className="flex flex-wrap gap-2 mb-4">
                  <Badge variant="outline">
                    {enrollment.program.difficultyLevel}
                  </Badge>
                  <Badge variant="outline">
                    {enrollment.program.durationDays} days
                  </Badge>
                </div>

                {enrollment.progress !== undefined && (
                  <div className="mb-4">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-muted-foreground">Progress</span>
                      <span className="font-medium">
                        {Math.round(enrollment.progress)}%
                      </span>
                    </div>
                    <div className="w-full bg-secondary rounded-full h-2">
                      <div
                        className="bg-primary h-2 rounded-full transition-all"
                        style={{ width: `${enrollment.progress}%` }}
                      />
                    </div>
                  </div>
                )}

                <div className="text-sm text-muted-foreground">
                  <p>
                    Started:{" "}
                    {new Date(enrollment.purchaseDate).toLocaleDateString()}
                  </p>
                  {enrollment.expiryDate && (
                    <p>
                      Expires:{" "}
                      {new Date(enrollment.expiryDate).toLocaleDateString()}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
