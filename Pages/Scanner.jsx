
import React, { useState, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Camera, Upload, Loader2, Sparkles, Award } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ScanResult from "../Scanner/ScanResult";
import PointsAnimation from "../Scanner/PointsAnimation";

export default function Scanner() {
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [scanResult, setScanResult] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [pointsEarned, setPointsEarned] = useState(null);
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const queryClient = useQueryClient();

  const saveScanMutation = useMutation({
    mutationFn: (scanData) => base44.entities.Scan.create(scanData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scans'] });
    },
  });

  const handleImageSelect = (file) => {
    setSelectedImage(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleFileInput = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleImageSelect(e.target.files[0]);
    }
  };

  const calculatePoints = (result) => {
    let points = 10; // Base points for scanning
    
    if (result.is_recyclable) {
      points += 20; // Bonus for recyclable items
    }
    
    // Bonus points based on confidence
    if (result.recyclability_confidence === 'high') {
      points += 10;
    } else if (result.recyclability_confidence === 'medium') {
      points += 5;
    }
    
    return points;
  };

  const updateUserStats = async (result, points) => {
    try {
      const user = await base44.auth.me();
      
      // If no user is logged in, or user data is somehow missing, log and exit.
      if (!user) {
        console.warn("No user found to update stats. Skipping user stats update.");
        return;
      }
      
      const newTotalScans = (user.total_scans || 0) + 1;
      const newRecyclableItems = result.is_recyclable 
        ? (user.recyclable_items || 0) + 1 
        : (user.recyclable_items || 0);
      const newPoints = (user.points || 0) + points;
      const newLevel = Math.floor(newPoints / 100) + 1;
      
      // Check for new badges
      const badges = user.badges || [];
      const newBadges = [...badges];
      
      if (newTotalScans >= 1 && !badges.includes('first_scan')) {
        newBadges.push('first_scan');
      }
      if (newTotalScans >= 10 && !badges.includes('scanner_pro')) {
        newBadges.push('scanner_pro');
      }
      if (newTotalScans >= 50 && !badges.includes('eco_warrior')) {
        newBadges.push('eco_warrior');
      }
      if (newRecyclableItems >= 25 && !badges.includes('recycling_champion')) {
        newBadges.push('recycling_champion');
      }
      if (newLevel >= 5 && !badges.includes('level_master')) {
        newBadges.push('level_master');
      }
      
      await base44.auth.updateMe({
        points: newPoints,
        level: newLevel,
        badges: newBadges,
        total_scans: newTotalScans,
        recyclable_items: newRecyclableItems
      });
      
      queryClient.invalidateQueries({ queryKey: ['user'] });
    } catch (error) {
      console.error("Error updating user stats:", error);
    }
  };

  const analyzeImage = async () => {
    if (!selectedImage) return;

    setIsAnalyzing(true);
    setScanResult(null);
    setPointsEarned(null);

    try {
      // Upload the image
      const { file_url } = await base44.integrations.Core.UploadFile({ file: selectedImage });

      // Analyze with AI
      const analysis = await base44.integrations.Core.InvokeLLM({
        prompt: `Analyze this waste item image and determine if it's recyclable. Provide detailed, practical recycling instructions suitable for India (Pune region). Be specific about the material type and any preparation needed before recycling.`,
        file_urls: [file_url],
        response_json_schema: {
          type: "object",
          properties: {
            item_name: { type: "string", description: "Name of the item" },
            is_recyclable: { type: "boolean" },
            recyclability_confidence: { 
              type: "string", 
              enum: ["high", "medium", "low"],
              description: "Confidence in the recyclability determination"
            },
            material_type: { type: "string", description: "Primary material (plastic, paper, glass, metal, organic, electronic, etc.)" },
            instructions: { type: "string", description: "Clear, step-by-step recycling or disposal instructions" },
            additional_notes: { type: "string", description: "Any special notes or warnings" }
          }
        }
      });

      const result = {
        ...analysis,
        image_url: file_url
      };

      setScanResult(result);

      // Calculate and award points
      const points = calculatePoints(result);
      setPointsEarned(points);
      
      // Save to history
      await saveScanMutation.mutateAsync(result);
      
      // Update user stats
      await updateUserStats(result, points);

    } catch (error) {
      console.error("Error analyzing image:", error);
      alert("Failed to analyze image. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const resetScanner = () => {
    setSelectedImage(null);
    setImagePreview(null);
    setScanResult(null);
    setPointsEarned(null);
  };

  return (
    <div className="min-h-full p-4 md:p-6">
      <div className="max-w-2xl mx-auto">
        
        {pointsEarned && <PointsAnimation points={pointsEarned} />}
        
        <AnimatePresence mode="wait">
          {!imagePreview && !scanResult ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              {/* Welcome Card */}
              <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-3xl p-8 text-white shadow-xl">
                <div className="flex items-center gap-3 mb-4">
                  <Sparkles className="w-8 h-8" />
                  <h2 className="text-2xl font-bold">Scan Your Waste</h2>
                </div>
                <p className="text-emerald-50 text-sm leading-relaxed">
                  Take a photo or upload an image of any waste item. Our AI will instantly tell you if it's recyclable and how to dispose of it properly.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-1 gap-4">
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleFileInput}
                  className="hidden"
                />
                <Button
                  onClick={() => cameraInputRef.current?.click()}
                  className="h-24 bg-white hover:bg-emerald-50 text-emerald-700 border-2 border-emerald-200 hover:border-emerald-400 shadow-lg hover:shadow-xl transition-all duration-300 rounded-2xl group"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <Camera className="w-7 h-7 text-white" />
                    </div>
                    <div className="text-left">
                      <div className="font-bold text-lg">Take Photo</div>
                      <div className="text-sm text-gray-500">Use your camera</div>
                    </div>
                  </div>
                </Button>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileInput}
                  className="hidden"
                />
                <Button
                  onClick={() => fileInputRef.current?.click()}
                  className="h-24 bg-white hover:bg-teal-50 text-teal-700 border-2 border-teal-200 hover:border-teal-400 shadow-lg hover:shadow-xl transition-all duration-300 rounded-2xl group"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-teal-500 to-cyan-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <Upload className="w-7 h-7 text-white" />
                    </div>
                    <div className="text-left">
                      <div className="font-bold text-lg">Upload Image</div>
                      <div className="text-sm text-gray-500">From your gallery</div>
                    </div>
                  </div>
                </Button>
              </div>

              {/* Tips Card */}
              <div className="bg-white rounded-2xl p-6 shadow-md border border-emerald-100">
                <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-emerald-500" />
                  Tips for Best Results
                </h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-start gap-2">
                    <span className="text-emerald-500 font-bold">•</span>
                    <span>Ensure good lighting for clear photos</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-emerald-500 font-bold">•</span>
                    <span>Focus on one item at a time</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-emerald-500 font-bold">•</span>
                    <span>Capture the entire item in frame</span>
                  </li>
                </ul>
              </div>
            </motion.div>
          ) : imagePreview && !scanResult ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-4"
            >
              {/* Image Preview */}
              <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-emerald-100">
                <img
                  src={imagePreview}
                  alt="Selected waste item"
                  className="w-full h-80 object-cover"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <Button
                  onClick={resetScanner}
                  variant="outline"
                  className="flex-1 h-14 rounded-2xl border-2 hover:bg-gray-50"
                  disabled={isAnalyzing}
                >
                  Cancel
                </Button>
                <Button
                  onClick={analyzeImage}
                  disabled={isAnalyzing}
                  className="flex-1 h-14 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5 mr-2" />
                      Analyze Item
                    </>
                  )}
                </Button>
              </div>
            </motion.div>
          ) : scanResult ? (
            <ScanResult result={scanResult} onReset={resetScanner} />
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}
