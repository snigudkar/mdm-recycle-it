import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Trophy, Award, Star, Zap, Target, TrendingUp, Crown } from "lucide-react";
import { motion } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

const BADGE_INFO = {
  first_scan: {
    name: "First Scan",
    icon: Star,
    color: "from-blue-400 to-blue-600",
    description: "Complete your first scan"
  },
  scanner_pro: {
    name: "Scanner Pro",
    icon: Zap,
    color: "from-purple-400 to-purple-600",
    description: "Scan 10 items"
  },
  eco_warrior: {
    name: "Eco Warrior",
    icon: Trophy,
    color: "from-emerald-400 to-emerald-600",
    description: "Scan 50 items"
  },
  recycling_champion: {
    name: "Recycling Champion",
    icon: Crown,
    color: "from-amber-400 to-amber-600",
    description: "Find 25 recyclable items"
  },
  level_master: {
    name: "Level Master",
    icon: Target,
    color: "from-pink-400 to-pink-600",
    description: "Reach Level 5"
  }
};

export default function Profile() {
  const { data: user, isLoading } = useQuery({
    queryKey: ['user'],
    queryFn: () => base44.auth.me(),
    staleTime: 0,
  });

  const { data: scans } = useQuery({
    queryKey: ['scans'],
    queryFn: () => base44.entities.Scan.list('-created_date'),
    initialData: [],
  });

  if (isLoading) {
    return (
      <div className="min-h-full p-4 md:p-6">
        <div className="max-w-2xl mx-auto space-y-6">
          <Skeleton className="h-48 rounded-3xl" />
          <Skeleton className="h-32 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      </div>
    );
  }

  const points = user?.points || 0;
  const level = user?.level || 1;
  const totalScans = user?.total_scans || 0;
  const recyclableItems = user?.recyclable_items || 0;
  const badges = user?.badges || [];
  
  const pointsToNextLevel = level * 100;
  const currentLevelPoints = points - ((level - 1) * 100);
  const progressToNextLevel = (currentLevelPoints / 100) * 100;
  
  const recyclingRate = totalScans > 0 ? Math.round((recyclableItems / totalScans) * 100) : 0;

  return (
    <div className="min-h-full p-4 md:p-6 pb-24">
      <div className="max-w-2xl mx-auto space-y-6">
        
        {/* Profile Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -mr-20 -mt-20" />
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/10 rounded-full -ml-16 -mb-16" />
          
          <div className="relative">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h2 className="text-3xl font-bold mb-1">{user?.full_name || 'Eco Hero'}</h2>
                <p className="text-emerald-100">{user?.email}</p>
              </div>
              <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                <Trophy className="w-10 h-10" />
              </div>
            </div>
            
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4">
                <div className="text-3xl font-black">{totalScans}</div>
                <div className="text-xs text-emerald-100 font-medium">Total Scans</div>
              </div>
              <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4">
                <div className="text-3xl font-black">{recyclableItems}</div>
                <div className="text-xs text-emerald-100 font-medium">Recyclable</div>
              </div>
              <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4">
                <div className="text-3xl font-black">{recyclingRate}%</div>
                <div className="text-xs text-emerald-100 font-medium">Rate</div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Level Progress */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl p-6 shadow-lg border border-emerald-100"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 bg-gradient-to-br from-amber-400 to-orange-500 rounded-2xl flex items-center justify-center shadow-lg">
                <TrendingUp className="w-7 h-7 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-800">Level {level}</h3>
                <p className="text-sm text-gray-500">{points} points</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-500">Next Level</div>
              <div className="font-bold text-emerald-600">{pointsToNextLevel - currentLevelPoints} pts</div>
            </div>
          </div>
          
          <div className="space-y-2">
            <Progress value={progressToNextLevel} className="h-3" />
            <div className="flex justify-between text-xs text-gray-500">
              <span>Level {level}</span>
              <span>Level {level + 1}</span>
            </div>
          </div>
        </motion.div>

        {/* Badges */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl p-6 shadow-lg border border-emerald-100"
        >
          <div className="flex items-center gap-2 mb-6">
            <Award className="w-6 h-6 text-emerald-600" />
            <h3 className="text-xl font-bold text-gray-800">Badges</h3>
            <Badge className="ml-auto bg-emerald-100 text-emerald-700 border-emerald-300">
              {badges.length} / {Object.keys(BADGE_INFO).length}
            </Badge>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            {Object.entries(BADGE_INFO).map(([key, badge]) => {
              const earned = badges.includes(key);
              const Icon = badge.icon;
              
              return (
                <motion.div
                  key={key}
                  whileHover={{ scale: earned ? 1.05 : 1 }}
                  className={`rounded-xl p-4 border-2 transition-all ${
                    earned 
                      ? 'bg-gradient-to-br ' + badge.color + ' text-white border-transparent shadow-lg' 
                      : 'bg-gray-50 border-gray-200 opacity-50'
                  }`}
                >
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-3 ${
                    earned ? 'bg-white/20 backdrop-blur-sm' : 'bg-gray-200'
                  }`}>
                    <Icon className={`w-7 h-7 ${earned ? 'text-white' : 'text-gray-400'}`} />
                  </div>
                  <h4 className={`font-bold text-sm mb-1 ${earned ? 'text-white' : 'text-gray-600'}`}>
                    {badge.name}
                  </h4>
                  <p className={`text-xs ${earned ? 'text-white/80' : 'text-gray-500'}`}>
                    {badge.description}
                  </p>
                  {earned && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="mt-2"
                    >
                      <Badge className="bg-white/20 backdrop-blur-sm text-white border-white/30 text-xs">
                        Earned! ✓
                      </Badge>
                    </motion.div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Impact Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl p-6 shadow-lg border border-blue-100"
        >
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Zap className="w-5 h-5 text-blue-600" />
            Your Environmental Impact
          </h3>
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-gray-700">Items properly sorted</span>
              <span className="font-bold text-blue-600">{totalScans}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-700">Recyclable items found</span>
              <span className="font-bold text-emerald-600">{recyclableItems}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-700">CO₂ saved (estimated)</span>
              <span className="font-bold text-green-600">{(recyclableItems * 0.5).toFixed(1)} kg</span>
            </div>
          </div>
        </motion.div>

      </div>
    </div>
  );
}