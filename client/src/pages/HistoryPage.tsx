import React from "react";
import { useScanHistory } from "@/hooks/use-scan";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { History, Calendar, AlertTriangle, ShieldCheck, AlertCircle } from "lucide-react";
import { format } from "date-fns";

export function HistoryPage() {
  const { data: history, isLoading } = useScanHistory();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!history || history.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center max-w-md mx-auto">
        <div className="w-24 h-24 bg-secondary rounded-full flex items-center justify-center mb-6">
          <History className="w-10 h-10 text-muted-foreground" />
        </div>
        <h2 className="font-display text-2xl font-bold mb-2">No scans yet</h2>
        <p className="text-muted-foreground">Your history of analyzed meals will appear here. Head over to the Scan tab to check your first dish!</p>
      </div>
    );
  }

  const getRiskIcon = (level: string | null) => {
    switch(level) {
      case 'SAFE': return <ShieldCheck className="w-4 h-4 text-green-500" />;
      case 'CAUTION': return <AlertCircle className="w-4 h-4 text-amber-500" />;
      case 'DANGER': return <AlertTriangle className="w-4 h-4 text-red-500" />;
      default: return null;
    }
  };

  const getRiskColor = (level: string | null) => {
    switch(level) {
      case 'SAFE': return "border-green-500/20 bg-green-500/5 text-green-600 dark:text-green-400";
      case 'CAUTION': return "border-amber-500/20 bg-amber-500/5 text-amber-600 dark:text-amber-400";
      case 'DANGER': return "border-red-500/20 bg-red-500/5 text-red-600 dark:text-red-400";
      default: return "border-border bg-card";
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-5xl mx-auto">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight mb-2">Scan History</h1>
        <p className="text-muted-foreground">A record of your previously analyzed meals and their safety ratings.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {history.map((scan) => (
          <Card key={scan.id} className="overflow-hidden flex flex-col rounded-3xl shadow-md border-border/50 hover:shadow-xl transition-all duration-300 group hover:-translate-y-1">
            <div className="h-48 relative bg-black/5">
              <img src={scan.imageUrl} alt={scan.detectedDish || "Meal"} className="w-full h-full object-cover" />
              <div className={`absolute top-4 right-4 px-3 py-1.5 rounded-full backdrop-blur-md border shadow-lg flex items-center gap-1.5 font-bold text-xs tracking-wider ${getRiskColor(scan.riskLevel)}`}>
                {getRiskIcon(scan.riskLevel)}
                {scan.riskLevel}
              </div>
            </div>
            
            <div className="p-5 flex-1 flex flex-col">
              <h3 className="font-display font-bold text-xl mb-1 line-clamp-1">{scan.detectedDish || "Unknown Dish"}</h3>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-4">
                <Calendar className="w-3.5 h-3.5" />
                {scan.scannedAt ? format(new Date(scan.scannedAt), "MMM d, yyyy • h:mm a") : "Unknown date"}
              </div>

              {scan.detectedAllergens && scan.detectedAllergens.length > 0 && (
                <div className="mt-auto pt-4 border-t border-border/50">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Flagged Allergens</p>
                  <div className="flex flex-wrap gap-1.5">
                    {scan.detectedAllergens.map((alg: string) => (
                      <Badge key={alg} variant="destructive" className="px-2 py-0.5 text-[10px] bg-red-500/10 text-red-600 hover:bg-red-500/20 border-0">{alg}</Badge>
                    ))}
                  </div>
                </div>
              )}
              
              {(!scan.detectedAllergens || scan.detectedAllergens.length === 0) && (
                <div className="mt-auto pt-4 border-t border-border/50">
                  <p className="text-xs font-semibold text-green-600 uppercase tracking-wider flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" /> No allergens detected
                  </p>
                </div>
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
