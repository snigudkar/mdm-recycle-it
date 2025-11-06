import React, { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, XCircle, ChevronDown, ChevronUp, Calendar } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

export default function HistoryItem({ scan, index }) {
  const [expanded, setExpanded] = useState(false);
  const isRecyclable = scan.is_recyclable;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ delay: index * 0.05 }}
      className="bg-white rounded-2xl shadow-lg border border-emerald-100 overflow-hidden hover:shadow-xl transition-shadow duration-300"
    >
      <div 
        className="p-4 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex gap-4">
          {/* Image */}
          <div className="relative w-24 h-24 rounded-xl overflow-hidden flex-shrink-0 shadow-md">
            <img
              src={scan.image_url}
              alt={scan.item_name}
              className="w-full h-full object-cover"
            />
            <div className={`absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center ${
              isRecyclable ? 'bg-emerald-500' : 'bg-red-500'
            } shadow-lg`}>
              {isRecyclable ? (
                <CheckCircle2 className="w-5 h-5 text-white" />
              ) : (
                <XCircle className="w-5 h-5 text-white" />
              )}
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-2">
              <h3 className="font-bold text-gray-800 text-lg truncate">
                {scan.item_name}
              </h3>
              {expanded ? (
                <ChevronUp className="w-5 h-5 text-gray-400 flex-shrink-0" />
              ) : (
                <ChevronDown className="w-5 h-5 text-gray-400 flex-shrink-0" />
              )}
            </div>
            
            <div className="flex flex-wrap gap-2 mb-2">
              <Badge className={`${
                isRecyclable 
                  ? 'bg-emerald-100 text-emerald-700 border-emerald-300' 
                  : 'bg-red-100 text-red-700 border-red-300'
              } border`}>
                {isRecyclable ? '♻️ Recyclable' : '⚠️ Not Recyclable'}
              </Badge>
              {scan.material_type && (
                <Badge variant="outline" className="border-emerald-200 text-gray-600">
                  {scan.material_type}
                </Badge>
              )}
            </div>

            <div className="flex items-center gap-1 text-xs text-gray-500">
              <Calendar className="w-3 h-3" />
              <span>{format(new Date(scan.created_date), 'MMM d, yyyy • h:mm a')}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Expanded Content */}
      {expanded && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="border-t border-emerald-100 bg-gradient-to-b from-emerald-50/50 to-white"
        >
          <div className="p-4 space-y-3">
            <div>
              <h4 className="font-semibold text-gray-800 mb-2 text-sm">
                {isRecyclable ? 'Recycling Instructions:' : 'Disposal Instructions:'}
              </h4>
              <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-line">
                {scan.instructions}
              </p>
            </div>
            
            {scan.additional_notes && (
              <div className="bg-amber-50 rounded-xl p-3 border border-amber-200">
                <h4 className="font-semibold text-amber-900 mb-1 text-sm">Note:</h4>
                <p className="text-amber-800 text-sm">
                  {scan.additional_notes}
                </p>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}