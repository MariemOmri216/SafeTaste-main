import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Camera,
  ChefHat,
  Clock3,
  CircleHelp,
  Image as ImageIcon,
  Leaf,
  Loader2,
  RefreshCw,
  Sparkles,
  ShieldCheck,
  Upload,
  UserRound,
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAnalyzeScan, useScanHistory } from "@/hooks/use-scan";
import { useGenerateRecipes } from "@/hooks/use-recipes";
import { useProfile } from "@/hooks/use-profile";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { getScanStatusLabel } from "@/lib/scan-status";
import { AnimatedCounter } from "@/components/ui/animated-counter";

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
const MAX_IMAGE_EDGE = 2048;
const FEATURED_BOWL_IMAGE =
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1100&h=900&fit=crop&auto=format&q=85";

export function ScanPage() {
  const uploadInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const imageLoadIdRef = useRef(0);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const analyzeMutation = useAnalyzeScan();
  const generateRecipesMutation = useGenerateRecipes();
  const [, setLocation] = useLocation();
  const { data: profile } = useProfile();
  const { data: history, isError: historyError } = useScanHistory();
  const { toast } = useToast();

  useEffect(() => {
    if (!imagePreview?.startsWith("blob:")) return;
    return () => URL.revokeObjectURL(imagePreview);
  }, [imagePreview]);

  const prepareImage = (file?: File) => {
    if (!file) return;

    const imageLoadId = ++imageLoadIdRef.current;
    setFileError(null);
    setImagePreview(null);
    setImageBase64(null);
    analyzeMutation.reset();

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setFileError("Choose a JPEG, PNG, or WebP image.");
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setFileError("This image is larger than 10 MB. Choose a smaller photo.");
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);

    const image = new Image();
    image.onload = () => {
      if (imageLoadId !== imageLoadIdRef.current) return;
      const scale = Math.min(1, MAX_IMAGE_EDGE / Math.max(image.width, image.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      const context = canvas.getContext("2d");

      if (!context) {
        setFileError("This photo could not be prepared. Please choose another image.");
        return;
      }

      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => {
        if (imageLoadId !== imageLoadIdRef.current) return;
        if (!blob) {
          setFileError("This photo could not be prepared. Please choose another image.");
          return;
        }

        const reader = new FileReader();
        reader.onload = (event) => {
          if (imageLoadId !== imageLoadIdRef.current) return;
          const result = event.target?.result;
          if (typeof result !== "string" || !result.includes(",")) {
            setFileError("This photo could not be read. Please choose another image.");
            return;
          }
          const imageData = result.split(",")[1];
          setImageBase64(imageData);
          analyzeMutation.mutate(imageData);
        };
        reader.onerror = () => {
          if (imageLoadId === imageLoadIdRef.current) {
            setFileError("This photo could not be read. Please try another image.");
          }
        };
        reader.readAsDataURL(blob);
      }, "image/jpeg", 0.88);
    };
    image.onerror = () => {
      if (imageLoadId === imageLoadIdRef.current) {
        setFileError("This file is not a readable image. Please choose another photo.");
      }
    };
    image.src = previewUrl;
  };

  const handleReplaceImage = () => {
    imageLoadIdRef.current += 1;
    setImagePreview(null);
    setImageBase64(null);
    setFileError(null);
    analyzeMutation.reset();
  };

  const handleGenerateRecipes = () => {
    if (!analyzeMutation.data?.ingredients.length) return;

    generateRecipesMutation.mutate(analyzeMutation.data.ingredients, {
      onSuccess: () => {
        toast({ title: "Recipes generated", description: "Your new ideas are ready to explore." });
        setLocation("/recipes");
      },
    });
  };

  const result = analyzeMutation.data;
  const statusStyles = {
    POTENTIAL_ALLERGEN_MATCH: "border-danger/20 bg-danger/5 text-danger",
    NO_POTENTIAL_MATCH: "border-caution/25 bg-caution/10 text-caution",
    NO_INGREDIENT_ESTIMATE: "border-caution/25 bg-caution/10 text-caution",
    UNIDENTIFIED: "border-caution/25 bg-caution/10 text-caution",
  };
  const statusLabels: Record<string, string> = {
    POTENTIAL_ALLERGEN_MATCH: "Potential allergy match found",
    NO_POTENTIAL_MATCH: "No saved allergies matched the estimate",
    NO_INGREDIENT_ESTIMATE: "Ingredient estimate unavailable",
    UNIDENTIFIED: "Sorry, we couldn't identify this food. Try another photo.",
  };
  const StatusIcon = result?.riskLevel === "POTENTIAL_ALLERGEN_MATCH"
    ? AlertTriangle
    : result?.riskLevel === "UNIDENTIFIED"
      ? CircleHelp
      : AlertCircle;
  const identifiedCount = history?.filter((scan) => Boolean(scan.detectedDish) && !scan.isSimulated).length ?? 0;
  const scanActivity = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));
    const scans = history?.filter((scan) => {
      if (!scan.scannedAt) return false;
      const scannedAt = new Date(scan.scannedAt);
      return !Number.isNaN(scannedAt.getTime())
        && scannedAt.getFullYear() === date.getFullYear()
        && scannedAt.getMonth() === date.getMonth()
        && scannedAt.getDate() === date.getDate();
    }).length ?? 0;
    return { day: format(date, "EEE"), date, scans };
  });
  const maxDailyScans = Math.max(...scanActivity.map(({ scans }) => scans), 1);

  return (
    <div className="mx-auto max-w-[1500px] space-y-7 pb-10">
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid items-center gap-6 lg:grid-cols-[1.02fr_0.98fr]"
      >
        <div className="py-2">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#A9CDB3]/20 bg-[#174C3C]/85 px-3.5 py-2 text-xs font-semibold text-[#DCEBDD] shadow-sm">
            <Sparkles className="h-3.5 w-3.5" /> YOUR PERSONAL FOOD COMPANION
          </div>
          <h1 className="max-w-2xl text-balance font-display text-4xl font-medium leading-[1.03] sm:text-5xl xl:text-6xl">
            A calmer kind of <span className="text-primary">food confidence.</span>
          </h1>
          <p className="mt-5 max-w-xl text-sm leading-7 text-muted-foreground sm:text-base">
            Add a meal photo to see its likely name, explore typical ingredients, and review possible matches with your saved allergies.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button onClick={() => cameraInputRef.current?.click()} className="h-12 rounded-full px-6">
              <Camera className="h-4 w-4" /> Scan with camera
            </Button>
            <Button variant="outline" onClick={() => uploadInputRef.current?.click()} className="h-12 rounded-full px-6">
              <Upload className="h-4 w-4" /> Upload a photo
            </Button>
          </div>
          <Link href="/profile" className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#A9CDB3]/20 bg-[#174C3C]/80 px-3.5 py-2 text-xs font-medium text-muted-foreground transition-all hover:border-[#A9CDB3]/45 hover:bg-[#287A55] hover:text-white">
            <UserRound className="h-4 w-4 text-primary" />
            {profile
              ? `${profile.allergies?.length ?? 0} allergies · ${profile.dietaryRestrictions?.length ?? 0} preferences saved`
              : "Set up your personal food profile"}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="relative mx-auto w-full max-w-2xl">
          <div aria-hidden="true" className="soft-grid absolute -inset-5 opacity-50" />
          <div className="relative aspect-[1.35/1] overflow-hidden rounded-[2rem] bg-[#dfe8d6] shadow-[0_28px_85px_-42px_rgba(16,54,38,0.5)] sm:rounded-[2.4rem]">
            <img
              src={FEATURED_BOWL_IMAGE}
              alt="A colorful bowl with fresh greens and vegetables"
              className="absolute inset-0 h-full w-full object-cover"
              loading="lazy"
              onError={(event) => { event.currentTarget.style.display = "none"; }}
            />
            <div className="absolute inset-0 bg-gradient-to-br from-[#174C3C]/5 via-transparent to-[#103D30]/70" />
            <div className="absolute left-5 top-5 flex items-center gap-2 rounded-full border border-[#A9CDB3]/25 bg-[#174C3C]/85 px-3 py-2 text-[11px] font-semibold text-white shadow-lg backdrop-blur-xl sm:left-7 sm:top-7">
              <span className="h-2 w-2 rounded-full bg-primary" /> Your personal food space
            </div>
            <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-3 text-white sm:bottom-7 sm:left-7 sm:right-7">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/65">Small details, more context</p>
                <p className="mt-2 max-w-sm font-display text-2xl font-medium leading-tight sm:text-3xl">Make every meal a little more considered.</p>
              </div>
              <span className="float-gently hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/25 bg-white/15 backdrop-blur-xl sm:flex"><Leaf className="h-5 w-5" /></span>
            </div>
          </div>
          <div className="absolute -bottom-4 right-3 flex items-center gap-3 rounded-2xl border border-[#A9CDB3]/25 bg-[#174C3C]/95 p-3 text-white shadow-xl shadow-black/25 backdrop-blur-xl sm:-right-3 sm:bottom-7 sm:p-4">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#287A55] text-white"><ShieldCheck className="h-5 w-5" /></span>
            <span><span className="block text-xs font-semibold">Personalized to you</span><span className="mt-0.5 block text-[10px] text-[#A9CDB3]">Your profile stays private</span></span>
          </div>
        </div>
      </motion.section>

      <section className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Saved scans", value: history?.length ?? 0, icon: Clock3, detail: "Your food journal" },
          { label: "Food names", value: identifiedCount, icon: Sparkles, detail: "Identified from photos" },
          { label: "Allergies saved", value: profile?.allergies?.length ?? 0, icon: ShieldCheck, detail: "In your personal profile" },
        ].map(({ label, value, icon: Icon, detail }, index) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.06 + index * 0.06 }}
            className="surface-card flex items-center gap-4 p-4 sm:p-5"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary"><Icon className="h-5 w-5" /></span>
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">{label}</p>
              <p className="mt-0.5 font-display text-2xl font-semibold"><AnimatedCounter value={value} /></p>
              <p className="truncate text-[10px] text-muted-foreground/80">{detail}</p>
            </div>
          </motion.div>
        ))}
      </section>

      <section className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(300px,0.65fr)]">
        <div className="space-y-5">
          <section id="food-scan" className="scroll-mt-24 space-y-4">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <p className="eyebrow">FOOD SCANNER</p>
                <h2 className="mt-1 text-2xl font-semibold sm:text-3xl">What’s on your plate?</h2>
              </div>
              <p className="max-w-md text-xs leading-relaxed text-muted-foreground sm:text-right">
                Choose an image to automatically recognize the likely food and review typical ingredients.
              </p>
            </div>

            <Card
              className={`overflow-hidden rounded-[1.75rem] border-2 transition-all duration-300 ${
                isDragging
                  ? "border-primary bg-primary/[0.04] shadow-[0_0_0_6px_hsl(var(--primary)/0.07)]"
                  : "border-dashed border-border/80 bg-[#174C3C]/65"
              }`}
              onDragOver={(event) => {
                event.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={(event) => {
                event.preventDefault();
                setIsDragging(false);
              }}
              onDrop={(event) => {
                event.preventDefault();
                setIsDragging(false);
                prepareImage(event.dataTransfer.files[0]);
              }}
            >
              <input
                ref={uploadInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(event) => {
                  prepareImage(event.currentTarget.files?.[0]);
                  event.currentTarget.value = "";
                }}
              />
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(event) => {
                  prepareImage(event.currentTarget.files?.[0]);
                  event.currentTarget.value = "";
                }}
              />

              {!imagePreview ? (
                <motion.div
                  animate={{ scale: isDragging ? 1.01 : 1 }}
                  className="relative flex min-h-64 flex-col items-center justify-center overflow-hidden px-5 py-9 text-center sm:min-h-[350px] sm:py-12"
                >
                  <div aria-hidden="true" className="soft-grid pointer-events-none absolute inset-0 opacity-60" />
                  <div className="relative mb-5 flex h-16 w-16 items-center justify-center rounded-[1.35rem] bg-primary text-primary-foreground shadow-xl shadow-primary/20">
                    <ImageIcon className="h-7 w-7" />
                    <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#174C3C] bg-[#DCEBDD] text-[#103D30]"><Sparkles className="h-3 w-3" /></span>
                  </div>
                  <h3 className="relative text-xl font-semibold">{isDragging ? "Drop your photo here" : "Start with a meal photo"}</h3>
                  <p className="relative mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
                    Drag an image into this space, browse your files, or take a photo. JPEG, PNG, and WebP up to 10 MB.
                  </p>
                  <div className="relative mt-6 flex flex-wrap justify-center gap-3">
                    <Button onClick={() => cameraInputRef.current?.click()} className="h-11 rounded-full px-5">
                      <Camera className="h-4 w-4" /> Take a photo
                    </Button>
                    <Button variant="outline" onClick={() => uploadInputRef.current?.click()} className="h-11 rounded-full px-5">
                      <Upload className="h-4 w-4" /> Browse files
                    </Button>
                  </div>
                </motion.div>
              ) : (
                <div className="grid lg:grid-cols-[1.15fr_0.85fr]">
                  <div className="relative min-h-64 overflow-hidden bg-[#102d21] sm:min-h-[370px]">
                    <img
                      src={imagePreview}
                      alt="Preview of the selected meal"
                      className="absolute inset-0 h-full w-full object-contain"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/20" />
                    <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full border border-white/20 bg-[#103D30]/75 px-3 py-1.5 text-[10px] font-semibold text-white backdrop-blur-md">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#A9CDB3]" /> YOUR PHOTO
                    </div>
                    {analyzeMutation.isPending && (
                      <div className="absolute inset-0 overflow-hidden bg-[#0a2017]/55 backdrop-blur-[2px]">
                        <div className="scan-sweep absolute inset-x-0 top-0 h-1/3 border-b border-[#A9CDB3]/80 bg-gradient-to-b from-transparent to-[#A9CDB3]/15 shadow-[0_8px_35px_-8px_rgba(169,205,179,0.55)]" />
                        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-white">
                          <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 bg-white/10 shadow-xl backdrop-blur-xl">
                            <Sparkles className="h-6 w-6 animate-pulse text-[#DCEBDD]" />
                          </span>
                          <h3 className="font-display text-xl font-semibold">Analyzing your food...</h3>
                          <p className="mt-2 text-xs text-white/65">This usually takes just a moment</p>
                          <div className="mt-5 h-1 w-44 overflow-hidden rounded-full bg-white/20">
                            <div className="h-full w-1/2 animate-pulse rounded-full bg-[#DCEBDD]" />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col justify-center p-5 sm:p-7">
                    <p className="eyebrow">IMAGE ADDED</p>
                    <h3 className="mt-2 font-display text-2xl font-semibold">Your scan is underway</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      We’ll suggest a likely food name and compare typical recipe ingredients with your saved allergies.
                    </p>
                    <Button
                      variant="outline"
                      onClick={handleReplaceImage}
                      disabled={analyzeMutation.isPending}
                      className="mt-6 h-11 w-fit rounded-full px-5"
                    >
                      <RefreshCw className="h-4 w-4" /> Choose another photo
                    </Button>
                    {fileError && (
                      <p role="alert" className="mt-4 rounded-xl border border-danger/20 bg-danger/5 px-3 py-2 text-sm text-danger">{fileError}</p>
                    )}
                    {analyzeMutation.isError && (
                      <p role="alert" className="mt-4 rounded-xl border border-danger/20 bg-danger/5 px-3 py-2 text-sm text-danger">
                        {analyzeMutation.error.message}
                        {/[.!?]$/.test(analyzeMutation.error.message) ? " " : ". "}Please try again.
                      </p>
                    )}
                    {!imageBase64 && !fileError && <p className="mt-4 text-xs text-muted-foreground">Preparing your photo…</p>}
                  </div>
                </div>
              )}
              {fileError && !imagePreview && (
                <p role="alert" className="border-t border-danger/15 bg-danger/5 px-5 py-3 text-sm text-danger">{fileError}</p>
              )}
            </Card>
          </section>

          <AnimatePresence mode="wait">
            {result && !analyzeMutation.isPending && (
              <motion.section
                key={`${result.detectedDish ?? "unidentified"}-${result.riskLevel}`}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ duration: 0.32 }}
                className="space-y-4"
              >
                <div className={`relative overflow-hidden rounded-[1.75rem] border p-5 sm:p-7 ${statusStyles[result.riskLevel]}`}>
                  <div aria-hidden="true" className="absolute -right-8 -top-12 h-44 w-44 rounded-full bg-current opacity-[0.04] blur-2xl" />
                  <div className="relative flex items-start gap-4">
                    <div className="rounded-2xl border border-[#A9CDB3]/15 bg-[#174C3C]/80 p-3 shadow-sm">
                      <StatusIcon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-[0.18em] opacity-70">YOUR FOOD SCAN</p>
                      <h2 className="mt-1 text-xl font-semibold sm:text-2xl">{statusLabels[result.riskLevel]}</h2>
                      <p className="mt-2 max-w-2xl text-sm leading-relaxed">{result.recommendation}</p>
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
                  <Card className="p-5 sm:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border/70 pb-5">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">Detected food</p>
                        <h3 className="mt-2 font-display text-3xl font-semibold">{result.detectedDish ?? "Not identified"}</h3>
                      </div>
                      {result.confidence !== null && result.riskLevel !== "UNIDENTIFIED" && (
                        <div className="rounded-2xl bg-secondary px-4 py-3 text-right">
                          <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Recognition confidence</p>
                          <p className="mt-1 font-display text-xl font-semibold text-primary">{Math.round(result.confidence * 100)}%</p>
                        </div>
                      )}
                    </div>
                    <div className="pt-5">
                      <h4 className="mb-1 text-sm font-semibold">Estimated ingredients <span className="font-normal text-muted-foreground">· not confirmed by the image</span></h4>
                      {result.ingredientEstimateSource && <p className="mb-3 text-xs text-muted-foreground">{result.ingredientEstimateSource}</p>}
                      {result.ingredients.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {result.ingredients.map((ingredient, index) => (
                            <motion.span
                              key={ingredient}
                              initial={{ opacity: 0, scale: 0.9 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ delay: index * 0.045 }}
                              className="inline-flex items-center gap-1.5 rounded-full border border-primary/10 bg-secondary/70 px-3 py-1.5 text-xs font-medium"
                            >
                              <span className="h-1.5 w-1.5 rounded-full bg-primary/60" />{ingredient}
                            </motion.span>
                          ))}
                        </div>
                      ) : (
                        <p className="rounded-xl bg-secondary/60 px-4 py-3 text-sm text-muted-foreground">No ingredient estimate is available for this result.</p>
                      )}

                      {result.potentialAllergyMatches.length > 0 && (
                        <div className="mt-5 rounded-2xl border border-danger/15 bg-danger/[0.045] p-4">
                          <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-danger">
                            <AlertTriangle className="h-4 w-4" /> Potential allergy matches in estimates
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {result.potentialAllergyMatches.map((allergen) => (
                              <Badge key={allergen} variant="destructive" className="rounded-full px-3 py-1">{allergen}</Badge>
                            ))}
                          </div>
                        </div>
                      )}
                      {result.potentialAllergyMatches.length === 0 && result.ingredients.length > 0 && (
                        <p className="mt-5 rounded-2xl border border-caution/20 bg-caution/10 p-4 text-sm leading-relaxed">
                          No saved allergy matched this estimate. Ingredients may be missing or different, so always confirm with the food provider.
                        </p>
                      )}
                    </div>
                  </Card>

                  <div className="flex flex-col gap-4">
                    <Card className="flex-1 p-5 sm:p-6">
                      <div className="mb-4 flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><ShieldCheck className="h-5 w-5" /></span>
                        <div><p className="text-sm font-semibold">Keep the full picture in mind</p><p className="text-xs text-muted-foreground">A helpful limitation</p></div>
                      </div>
                      <p className="text-sm leading-6 text-muted-foreground">
                        Food recognition may be incorrect. Ingredient lists are generic estimates and do not show hidden ingredients or cross-contact. Never use this result to determine whether a meal is safe; verify with the food provider.
                      </p>
                    </Card>
                    <Button
                      onClick={handleGenerateRecipes}
                      disabled={generateRecipesMutation.isPending || result.ingredients.length === 0}
                      className="h-12 rounded-xl"
                    >
                      {generateRecipesMutation.isPending
                        ? <><Loader2 className="h-4 w-4 animate-spin" /> Creating ideas…</>
                        : <><ChefHat className="h-4 w-4" /> Create & save recipe ideas <ArrowRight className="h-4 w-4" /></>}
                    </Button>
                    {generateRecipesMutation.isError && (
                      <p role="alert" className="rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger">{generateRecipesMutation.error.message}</p>
                    )}
                  </div>
                </div>
              </motion.section>
            )}
          </AnimatePresence>
        </div>

        <aside className="grid content-start gap-4 sm:grid-cols-2 xl:grid-cols-1">
          <Card className="relative overflow-hidden bg-gradient-to-br from-[#174C3C] to-[#103D30] p-5 text-white sm:p-6">
            <div aria-hidden="true" className="absolute -right-10 -top-12 h-36 w-36 rounded-full bg-[#65A982]/15 blur-2xl" />
            <div className="relative">
              <div className="flex items-center gap-2 text-[#A9CDB3]">
                <Leaf className="h-4 w-4" />
                <p className="text-[10px] font-bold uppercase tracking-[0.18em]">Your food profile</p>
              </div>
              <h2 className="mt-3 font-display text-xl font-medium">Personalize your checks</h2>
              <p className="mt-2 text-sm leading-relaxed text-white/65">
                Saved allergies are compared with typical ingredients in the recipe catalog.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="rounded-full border border-white/10 bg-white/[0.08] px-3 py-1.5 text-xs text-white/80">{profile?.allergies?.length ?? 0} allergies</span>
                <span className="rounded-full border border-white/10 bg-white/[0.08] px-3 py-1.5 text-xs text-white/80">{profile?.dietaryRestrictions?.length ?? 0} preferences</span>
              </div>
              <Button asChild variant="secondary" className="mt-5 h-10 rounded-full border border-[#A9CDB3]/35 bg-[#287A55] px-4 text-white hover:bg-[#65A982] hover:text-[#103D30]">
                <Link href="/profile">Review your profile <ArrowRight className="h-4 w-4" /></Link>
              </Button>
            </div>
          </Card>

          <Card className="p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <p className="eyebrow">YOUR LAST 7 DAYS</p>
                <h2 className="mt-1 text-lg font-semibold">Scan activity</h2>
              </div>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-secondary text-primary"><Clock3 className="h-4 w-4" /></span>
            </div>
            <div
              role="img"
              aria-label={`Scan activity over the last seven days: ${scanActivity.map(({ day, scans }) => `${day} ${scans}`).join(", ")}`}
              className="flex h-28 items-end justify-between gap-2 border-b border-border/70 pb-2"
            >
              {scanActivity.map(({ day, scans, date }, index) => (
                <div key={day} className="group flex h-full flex-1 flex-col items-center justify-end gap-2" title={`${format(date, "EEEE, MMM d")}: ${scans} ${scans === 1 ? "scan" : "scans"}`}>
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${Math.max((scans / maxDailyScans) * 72, scans > 0 ? 8 : 3)}px` }}
                    transition={{ duration: 0.45, delay: index * 0.045 }}
                    className={`w-full max-w-7 rounded-t-lg transition-colors ${scans > 0 ? "bg-primary/70 group-hover:bg-primary" : "bg-secondary"}`}
                  />
                  <span className="text-[9px] font-medium text-muted-foreground">{day}</span>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-muted-foreground">A simple view of your saved scans, based on their dates.</p>
          </Card>

          <Card className="p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div><p className="eyebrow">A RECORD FOR YOU</p><h2 className="mt-1 text-lg font-semibold">Recent scans</h2></div>
              <Link href="/history" className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold text-primary transition-colors hover:bg-secondary">
                See all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            {historyError ? (
              <p role="alert" className="rounded-xl border border-danger/20 bg-danger/5 px-4 py-5 text-sm text-danger">
                Recent scans couldn’t be loaded. Visit history or refresh to try again.
              </p>
            ) : history && history.length > 0 ? (
              <div className="divide-y divide-border/70">
                {history.slice(0, 3).map((scan) => {
                  const scannedAt = scan.scannedAt ? new Date(scan.scannedAt) : null;
                  const scanDate = scannedAt && !Number.isNaN(scannedAt.getTime())
                    ? format(scannedAt, "MMM d, yyyy")
                    : "Date unavailable";
                  return (
                    <div key={scan.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{scan.detectedDish || "Unidentified dish"}</p>
                        <p className="mt-1 flex items-center gap-1 text-[10px] text-muted-foreground"><Clock3 className="h-3 w-3" />{scanDate}</p>
                      </div>
                      <Badge variant="outline" className="shrink-0 rounded-full bg-[#174C3C]/75 text-[10px]">
                        {getScanStatusLabel(scan.riskLevel)}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="rounded-xl bg-secondary/60 px-4 py-5 text-sm leading-relaxed text-muted-foreground">
                Your food recognition results will appear here. Start with a clear photo of your next dish.
              </p>
            )}
          </Card>
        </aside>
      </section>
    </div>
  );
}
