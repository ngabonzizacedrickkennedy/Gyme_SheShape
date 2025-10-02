// src/app/(admin)/admin/programs/edit/[id]/page.tsx
"use client";

import { use, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  ArrowLeft,
  Save,
  Plus,
  Edit,
  Trash2,
  GripVertical,
  Video,
  CheckCircle2,
} from "lucide-react";
import { api } from "@/lib/api";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { toast } from "react-toastify";

// Form schemas
const programSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  difficultyLevel: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]),
  durationDays: z.coerce.number().min(1, "Duration must be at least 1 day"),
  price: z.coerce.number().min(0, "Price cannot be negative"),
  isActive: z.boolean().default(true),
  category: z.string().optional(),
  tags: z.array(z.string()).optional(),
  targetGoals: z.array(z.string()).optional(),
  equipmentNeeded: z.array(z.string()).optional(),
  bodyFocus: z.array(z.string()).optional(),
});

const sessionSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().optional(),
  videoUrl: z
    .string()
    .url("Please enter a valid URL")
    .optional()
    .or(z.literal("")),
  durationMinutes: z.coerce
    .number()
    .min(1, "Duration must be at least 1 minute")
    .optional(),
  sessionOrder: z.coerce.number().min(1),
});

type ProgramFormValues = z.infer<typeof programSchema>;
type SessionFormValues = z.infer<typeof sessionSchema>;

interface GymSession {
  id: number;
  title: string;
  description?: string;
  videoUrl?: string;
  durationMinutes?: number;
  sessionOrder: number;
}

const CATEGORIES = [
  { value: "STRENGTH", label: "Strength Training" },
  { value: "CARDIO", label: "Cardio & Endurance" },
  { value: "YOGA", label: "Yoga & Flexibility" },
  { value: "PILATES", label: "Pilates" },
  { value: "HIIT", label: "High Intensity Interval Training" },
  { value: "WEIGHT_LOSS", label: "Weight Loss" },
  { value: "MUSCLE_BUILDING", label: "Muscle Building" },
  { value: "REHABILITATION", label: "Rehabilitation & Recovery" },
  { value: "FUNCTIONAL", label: "Functional Fitness" },
  { value: "DANCE", label: "Dance Fitness" },
  { value: "OUTDOOR", label: "Outdoor Activities" },
  { value: "GENERAL_FITNESS", label: "General Fitness" },
];

export default function EditProgramPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: programId } = use(params);
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("basic");

  // Session management state
  const [sessions, setSessions] = useState<GymSession[]>([]);
  const [isSessionDialogOpen, setIsSessionDialogOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<GymSession | null>(null);

  // Multi-select state
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [selectedEquipment, setSelectedEquipment] = useState<string[]>([]);
  const [selectedBodyFocus, setSelectedBodyFocus] = useState<string[]>([]);
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);

  // Program form
  const programForm = useForm<ProgramFormValues>({
    resolver: zodResolver(programSchema),
  });

  // Session form
  const sessionForm = useForm<SessionFormValues>({
    resolver: zodResolver(sessionSchema),
  });

  // Fetch program data
  useEffect(() => {
    const fetchProgram = async () => {
      try {
        setIsFetching(true);
        const [programRes, sessionsRes] = await Promise.all([
          api.get(`/api/gym/programs/${programId}`),
          api.get(`/api/gym/programs/${programId}/sessions`),
        ]);

        const program = programRes.data;

        programForm.reset({
          title: program.title,
          description: program.description || "",
          difficultyLevel: program.difficultyLevel,
          durationDays: program.durationDays,
          price: program.price,
          isActive: program.isActive,
          category: program.category || "",
        });

        setSelectedTags(program.tags || []);
        setSelectedEquipment(program.equipmentNeeded || []);
        setSelectedBodyFocus(program.bodyFocus || []);
        setSelectedGoals(program.targetGoals || []);
        setSessions(sessionsRes.data);
      } catch (err: any) {
        console.error("Error fetching program:", err);
        setError(err.response?.data?.message || "Failed to load program");
        toast.error("Failed to load program");
      } finally {
        setIsFetching(false);
      }
    };

    fetchProgram();
  }, [programId]);

  // Save program
  const onSaveProgram = async (data: ProgramFormValues) => {
    setIsLoading(true);
    setError(null);

    try {
      const formData = {
        ...data,
        tags: selectedTags,
        equipmentNeeded: selectedEquipment,
        bodyFocus: selectedBodyFocus,
        targetGoals: selectedGoals,
      };

      await api.put(`/api/gym/programs/${programId}`, formData);
      toast.success("Program updated successfully!");
      setActiveTab("sessions");
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.message || "Failed to update program";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // Session management functions
  const openSessionDialog = (session?: GymSession) => {
    if (session) {
      setEditingSession(session);
      sessionForm.reset({
        title: session.title,
        description: session.description || "",
        videoUrl: session.videoUrl || "",
        durationMinutes: session.durationMinutes,
        sessionOrder: session.sessionOrder,
      });
    } else {
      setEditingSession(null);
      sessionForm.reset({
        title: "",
        description: "",
        videoUrl: "",
        durationMinutes: undefined,
        sessionOrder: sessions.length + 1,
      });
    }
    setIsSessionDialogOpen(true);
  };

  const onSaveSession = async (data: SessionFormValues) => {
    try {
      if (editingSession) {
        await api.put(`/api/gym/sessions/${editingSession.id}`, data);
        setSessions(
          sessions.map((s) =>
            s.id === editingSession.id ? { ...s, ...data } : s
          )
        );
        toast.success("Session updated successfully!");
      } else {
        const response = await api.post(
          `/api/gym/programs/${programId}/sessions`,
          data
        );
        setSessions([...sessions, response.data]);
        toast.success("Session added successfully!");
      }
      setIsSessionDialogOpen(false);
      sessionForm.reset();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to save session");
    }
  };

  const deleteSession = async (sessionId: number) => {
    if (!confirm("Are you sure you want to delete this session?")) return;

    try {
      await api.delete(`/api/gym/sessions/${sessionId}`);
      setSessions(sessions.filter((s) => s.id !== sessionId));
      toast.success("Session deleted successfully!");
    } catch (err: any) {
      toast.error("Failed to delete session");
    }
  };

  const toggleItem = (
    item: string,
    list: string[],
    setList: (items: string[]) => void
  ) => {
    if (list.includes(item)) {
      setList(list.filter((i) => i !== item));
    } else {
      setList([...list, item]);
    }
  };

  if (isFetching) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="flex items-center justify-between mb-6">
        <Button variant="ghost" onClick={() => router.push("/admin/programs")}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Programs
        </Button>
        <h1 className="text-3xl font-bold">Edit Program</h1>
      </div>

      {error && (
        <Alert variant="destructive" className="mb-6">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="basic">
            <CheckCircle2 className="h-4 w-4 mr-2" />
            Basic Info
          </TabsTrigger>
          <TabsTrigger value="details">Details & Attributes</TabsTrigger>
          <TabsTrigger value="sessions">
            Sessions ({sessions.length})
          </TabsTrigger>
        </TabsList>

        {/* Basic Info Tab */}
        <TabsContent value="basic">
          <Card>
            <form onSubmit={programForm.handleSubmit(onSaveProgram)}>
              <CardHeader>
                <CardTitle>Program Information</CardTitle>
                <CardDescription>
                  Update the core details of your program
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="title">Program Title *</Label>
                  <Input
                    id="title"
                    {...programForm.register("title")}
                    disabled={isLoading}
                  />
                  {programForm.formState.errors.title && (
                    <p className="text-sm text-red-500">
                      {programForm.formState.errors.title.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description *</Label>
                  <Textarea
                    id="description"
                    rows={5}
                    {...programForm.register("description")}
                    disabled={isLoading}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Difficulty Level *</Label>
                    <Select
                      value={programForm.watch("difficultyLevel")}
                      onValueChange={(value) =>
                        programForm.setValue("difficultyLevel", value as any)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="BEGINNER">Beginner</SelectItem>
                        <SelectItem value="INTERMEDIATE">
                          Intermediate
                        </SelectItem>
                        <SelectItem value="ADVANCED">Advanced</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Category</Label>
                    <Select
                      value={programForm.watch("category")}
                      onValueChange={(value) =>
                        programForm.setValue("category", value)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORIES.map((cat) => (
                          <SelectItem key={cat.value} value={cat.value}>
                            {cat.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Duration (Days) *</Label>
                    <Input
                      type="number"
                      {...programForm.register("durationDays")}
                      disabled={isLoading}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Price ($) *</Label>
                    <Input
                      type="number"
                      step="0.01"
                      {...programForm.register("price")}
                      disabled={isLoading}
                    />
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    checked={programForm.watch("isActive")}
                    onCheckedChange={(checked) =>
                      programForm.setValue("isActive", checked)
                    }
                  />
                  <Label>Program is Active</Label>
                </div>
              </CardContent>
              <CardFooter>
                <Button type="submit" disabled={isLoading}>
                  {isLoading && <LoadingSpinner size="sm" className="mr-2" />}
                  <Save className="h-4 w-4 mr-2" />
                  Save & Continue
                </Button>
              </CardFooter>
            </form>
          </Card>
        </TabsContent>

        {/* Details Tab */}
        <TabsContent value="details">
          <Card>
            <CardHeader>
              <CardTitle>Program Attributes</CardTitle>
              <CardDescription>
                Define target goals, equipment, and body focus areas
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <Label>Target Goals</Label>
                <div className="flex flex-wrap gap-2">
                  {[
                    "Weight Loss",
                    "Muscle Gain",
                    "Strength",
                    "Endurance",
                    "Flexibility",
                    "Toning",
                  ].map((goal) => (
                    <Badge
                      key={goal}
                      variant={
                        selectedGoals.includes(goal) ? "default" : "outline"
                      }
                      className="cursor-pointer"
                      onClick={() =>
                        toggleItem(goal, selectedGoals, setSelectedGoals)
                      }
                    >
                      {goal}
                    </Badge>
                  ))}
                </div>
              </div>

              <Separator />

              <div className="space-y-3">
                <Label>Equipment Needed</Label>
                <div className="flex flex-wrap gap-2">
                  {[
                    "Dumbbells",
                    "Barbell",
                    "Resistance Bands",
                    "Yoga Mat",
                    "None Required",
                  ].map((equip) => (
                    <Badge
                      key={equip}
                      variant={
                        selectedEquipment.includes(equip)
                          ? "default"
                          : "outline"
                      }
                      className="cursor-pointer"
                      onClick={() =>
                        toggleItem(
                          equip,
                          selectedEquipment,
                          setSelectedEquipment
                        )
                      }
                    >
                      {equip}
                    </Badge>
                  ))}
                </div>
              </div>

              <Separator />

              <div className="space-y-3">
                <Label>Body Focus Areas</Label>
                <div className="flex flex-wrap gap-2">
                  {[
                    "Full Body",
                    "Upper Body",
                    "Lower Body",
                    "Core",
                    "Arms",
                    "Legs",
                  ].map((focus) => (
                    <Badge
                      key={focus}
                      variant={
                        selectedBodyFocus.includes(focus)
                          ? "default"
                          : "outline"
                      }
                      className="cursor-pointer"
                      onClick={() =>
                        toggleItem(
                          focus,
                          selectedBodyFocus,
                          setSelectedBodyFocus
                        )
                      }
                    >
                      {focus}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button
                onClick={programForm.handleSubmit(onSaveProgram)}
                disabled={isLoading}
              >
                {isLoading && <LoadingSpinner size="sm" className="mr-2" />}
                <Save className="h-4 w-4 mr-2" />
                Save Attributes
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        {/* Sessions Tab */}
        <TabsContent value="sessions">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Program Sessions</CardTitle>
                  <CardDescription>
                    Add and manage workout sessions for this program
                  </CardDescription>
                </div>
                <Button onClick={() => openSessionDialog()}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Session
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {sessions.length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed rounded-lg">
                  <Video className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="font-semibold mb-2">No Sessions Yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Start building your program by adding workout sessions
                  </p>
                  <Button onClick={() => openSessionDialog()}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add First Session
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {sessions
                    .sort((a, b) => a.sessionOrder - b.sessionOrder)
                    .map((session) => (
                      <div
                        key={session.id}
                        className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50"
                      >
                        <div className="flex items-center gap-4 flex-1">
                          <GripVertical className="h-5 w-5 text-muted-foreground" />
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <Badge variant="outline">
                                Session {session.sessionOrder}
                              </Badge>
                              <h4 className="font-semibold">{session.title}</h4>
                            </div>
                            {session.description && (
                              <p className="text-sm text-muted-foreground mt-1">
                                {session.description}
                              </p>
                            )}
                            <div className="flex gap-4 mt-2 text-sm text-muted-foreground">
                              {session.durationMinutes && (
                                <span>{session.durationMinutes} minutes</span>
                              )}
                              {session.videoUrl && (
                                <span className="flex items-center gap-1">
                                  <Video className="h-3 w-3" />
                                  Video included
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openSessionDialog(session)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteSession(session.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </CardContent>
            <CardFooter>
              <Button
                variant="outline"
                onClick={() => router.push("/admin/programs")}
              >
                Finish & Return to Programs
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Session Dialog */}
      <Dialog open={isSessionDialogOpen} onOpenChange={setIsSessionDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <form onSubmit={sessionForm.handleSubmit(onSaveSession)}>
            <DialogHeader>
              <DialogTitle>
                {editingSession ? "Edit Session" : "Add New Session"}
              </DialogTitle>
              <DialogDescription>
                {editingSession
                  ? "Update the session details below"
                  : "Add a new workout session to your program"}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="session-title">Session Title *</Label>
                <Input
                  id="session-title"
                  {...sessionForm.register("title")}
                  placeholder="e.g., Full Body Warm-up"
                />
                {sessionForm.formState.errors.title && (
                  <p className="text-sm text-red-500">
                    {sessionForm.formState.errors.title.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="session-description">Description</Label>
                <Textarea
                  id="session-description"
                  {...sessionForm.register("description")}
                  rows={3}
                  placeholder="Describe what this session covers..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="session-duration">Duration (minutes)</Label>
                  <Input
                    id="session-duration"
                    type="number"
                    {...sessionForm.register("durationMinutes")}
                    placeholder="30"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="session-order">Session Order *</Label>
                  <Input
                    id="session-order"
                    type="number"
                    {...sessionForm.register("sessionOrder")}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="session-video">Video URL</Label>
                <Input
                  id="session-video"
                  {...sessionForm.register("videoUrl")}
                  placeholder="https://youtube.com/watch?v=..."
                />
                {sessionForm.formState.errors.videoUrl && (
                  <p className="text-sm text-red-500">
                    {sessionForm.formState.errors.videoUrl.message}
                  </p>
                )}
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsSessionDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">
                <Save className="h-4 w-4 mr-2" />
                {editingSession ? "Update Session" : "Add Session"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
