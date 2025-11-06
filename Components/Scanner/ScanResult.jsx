import React from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle, AlertCircle, Recycle, Trash2, Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function ScanResult({ result, onReset }) {
  const isRecyclable = result.is_recyclable;
  
  const confidenceColors = {
    high: "bg-green-100 text-green-700 border-green-300",
    medium: "bg-yellow-100 text-yellow-700 border-yellow-300",
    low: "bg-orange-100 text-orange-700 border-orange-300"
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {/* Result Header */}
      <div className={`rounded-3xl p-8 text-white shadow-2xl ${
        isRecyclable 
          ? 'bg-gradient-to-br from-emerald-500 to-teal-600' 
          : 'bg-gradient-to-br from-red-500 to-rose-600'
      }`}>
        <div className="flex items-start gap-4 mb-4">
          {isRecyclable ? (
            <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
              <CheckCircle2 className="w-10 h-10" />
            </div>
          ) : (
            <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
              <XCircle className="w-10 h-10" />
            </div>
          )}
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <h2 className="text-2xl font-bold">{result.item_name}</h2>
            </div>
            <p className="text-lg font-semibold opacity-90">
              {isRecyclable ? '♻️ Recyclable!' : '⚠️ Not Recyclable'}
            </p>
          </div>
        </div>
        
        <div className="flex gap-2">
          <Badge className="bg-white/20 backdrop-blur-sm text-white border-white/30 hover:bg-white/30">
            {result.material_type || 'Unknown material'}
          </Badge>
          {result.recyclability_confidence && (
            <Badge className="bg-white/20 backdrop-blur-sm text-white border-white/30 hover:bg-white/30">
              {result.recyclability_confidence} confidence
            </Badge>
          )}
        </div>
      </div>

      {/* Item Image */}
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-emerald-100">
        <img
          src={result.image_url}
          alt={result.item_name}
          className="w-full h-64 object-cover"
        />
      </div>

      {/* Instructions */}
      <div className="bg-white rounded-2xl p-6 shadow-lg border border-emerald-100">
        <div className="flex items-center gap-3 mb-4">
          {isRecyclable ? (
            <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
              <Recycle className="w-6 h-6 text-emerald-600" />
            </div>
          ) : (
            <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
              <Trash2 className="w-6 h-6 text-red-600" />
            </div>
          )}
          <h3 className="text-lg font-bold text-gray-800">
            {isRecyclable ? 'How to Recycle' : 'Disposal Instructions'}
          </h3>
        </div>
        <p className="text-gray-700 leading-relaxed whitespace-pre-line">
          {result.instructions}
        </p>
      </div>

      {/* Additional Notes */}
      {result.additional_notes && (
        <div className="bg-amber-50 rounded-2xl p-6 shadow-md border border-amber-200">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0">
              <Info className="w-6 h-6 text-amber-600" />
            </div>
            <div>
              <h4 className="font-semibold text-amber-900 mb-2">Important Notes</h4>
              <p className="text-amber-800 text-sm leading-relaxed">
                {result.additional_notes}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Action Button */}
      <Button
        onClick={onReset}
        className="w-full h-14 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 text-lg font-semibold"
      >
        Scan Another Item
      </Button>
    </motion.div>
  );
}