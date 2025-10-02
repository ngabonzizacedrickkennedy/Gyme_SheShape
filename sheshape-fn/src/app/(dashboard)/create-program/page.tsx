// src/app/(dashboard)/create-program/page.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { api } from "@/lib/api";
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
import { Alert, AlertDescription } from "@/components/ui/alert";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { ArrowLeft, Save, Dumbbell } from "lucide-react";
import { toast } from "react-toastify";

// Form schema
const programSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  difficultyLevel: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]),
  durationDays: z.coerce.number().min(1, "Duration must be at least 1 day"),
  price: z.coerce.number().min(0, "Price cannot be negative"),
  isActive: z.boolean().default(true),
});

type ProgramFormValues = z.infer<typeof programSchema>;

export default function CreateProgramPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ProgramFormValues>({
    resolver: zodResolver(programSchema),
    defaultValues: {
      title: "",
      description: "",
      difficultyLevel: "BEGINNER",
      durationDays: 30,
      price: 0,
      isActive: true,
    },
  });

  const watchIsActive = watch("isActive");
  const watchDifficultyLevel = watch("difficultyLevel");

  const onSubmit = async (data: ProgramFormValues) => {
    setIsSubmitting(true);
    setError(null);

    try {
      const response = await api.post("/api/gym/programs", data);
      toast.success("Program created successfully!");
      router.push("/my-programs");
    } catch (err: any) {
      console.error("Failed to create program:", err);
      const errorMessage =
        err.response?.data?.message ||
        "Failed to create program. Please try again.";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Create New Program</h1>
            <p className="text-muted-foreground mt-1">
              Design a new fitness program for your clients
            </p>
          </div>
        </div>
      </div>

      {/* Form Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Dumbbell className="h-6 w-6 text-primary" />
            </div>
            <div>
              <CardTitle>Program Details</CardTitle>
              <CardDescription>
                Fill in the information below to create your program
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <form onSubmit={handleSubmit(onSubmit)}>
          <CardContent className="space-y-6">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {/* Basic Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Basic Information</h3>

              <div className="space-y-2">
                <Label htmlFor="title">
                  Program Title <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="title"
                  placeholder="e.g., 8-Week Muscle Building Program"
                  {...register("title")}
                  disabled={isSubmitting}
                  className={errors.title ? "border-red-500" : ""}
                />
                {errors.title && (
                  <p className="text-red-500 text-sm">{errors.title.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">
                  Description <span className="text-red-500">*</span>
                </Label>
                <Textarea
                  id="description"
                  placeholder="Describe your program, what it includes, and who it's for..."
                  rows={5}
                  {...register("description")}
                  disabled={isSubmitting}
                  className={errors.description ? "border-red-500" : ""}
                />
                {errors.description && (
                  <p className="text-red-500 text-sm">
                    {errors.description.message}
                  </p>
                )}
              </div>
            </div>

            {/* Program Settings */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Program Settings</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="difficultyLevel">
                    Difficulty Level <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={watchDifficultyLevel}
                    onValueChange={(value) =>
                      setValue("difficultyLevel", value as any)
                    }
                    disabled={isSubmitting}
                  >
                    <SelectTrigger id="difficultyLevel">
                      <SelectValue placeholder="Select difficulty" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="BEGINNER">Beginner</SelectItem>
                      <SelectItem value="INTERMEDIATE">Intermediate</SelectItem>
                      <SelectItem value="ADVANCED">Advanced</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.difficultyLevel && (
                    <p className="text-red-500 text-sm">
                      {errors.difficultyLevel.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="durationDays">
                    Duration (Days) <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="durationDays"
                    type="number"
                    min="1"
                    placeholder="e.g., 30"
                    {...register("durationDays")}
                    disabled={isSubmitting}
                    className={errors.durationDays ? "border-red-500" : ""}
                  />
                  {errors.durationDays && (
                    <p className="text-red-500 text-sm">
                      {errors.durationDays.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="price">
                  Price ($) <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="price"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="e.g., 49.99"
                  {...register("price")}
                  disabled={isSubmitting}
                  className={errors.price ? "border-red-500" : ""}
                />
                {errors.price && (
                  <p className="text-red-500 text-sm">{errors.price.message}</p>
                )}
                <p className="text-sm text-muted-foreground">
                  Set to 0 for free programs
                </p>
              </div>
            </div>

            {/* Visibility */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Visibility</h3>

              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div className="space-y-1">
                  <Label htmlFor="isActive" className="text-base font-medium">
                    Active Status
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    {watchIsActive
                      ? "Program is visible and available for purchase"
                      : "Program is hidden and not available"}
                  </p>
                </div>
                <Switch
                  id="isActive"
                  checked={watchIsActive}
                  onCheckedChange={(checked) => setValue("isActive", checked)}
                  disabled={isSubmitting}
                />
              </div>
            </div>
          </CardContent>

          <CardFooter className="flex justify-between border-t pt-6">
            <Button
              variant="outline"
              type="button"
              onClick={() => router.back()}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <LoadingSpinner size="sm" className="mr-2" />}
              <Save className="mr-2 h-4 w-4" />
              Create Program
            </Button>
          </CardFooter>
        </form>
      </Card>

      {/* Info Box */}
      <Card className="mt-6 bg-muted/50">
        <CardContent className="pt-6">
          <h4 className="font-semibold mb-2">Next Steps</h4>
          <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
            <li>After creating the program, you can add workout sessions</li>
            <li>Add exercises, videos, and detailed instructions</li>
            <li>Set the program as active when ready to publish</li>
            <li>Monitor enrollments from your dashboard</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
