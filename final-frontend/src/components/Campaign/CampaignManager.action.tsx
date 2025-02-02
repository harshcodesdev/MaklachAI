// components/Campaign/CampaignManager.tsx
"use client";

import { useState, useEffect } from "react";
import {
  AlertCircle,
  Play,
  Pause,
  Square,
  Phone,
  RefreshCcw,
} from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  fetchCampaigns, 
  startCampaign, 
  pauseCampaign, 
  stopCampaign,
  type Campaign 
} from "../../../actions/campaign/campaigns.actions";

interface CampaignStats {
  totalCalls: number;
  completedCalls: number;
  failedCalls: number;
}

const CampaignManager = () => {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [selectedCampaign, setSelectedCampaign] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<CampaignStats>({
    totalCalls: 0,
    completedCalls: 0,
    failedCalls: 0,
  });

  const loadCampaigns = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await fetchCampaigns();
      
      if (result.error) {
        setError(result.error);
      } else if (result.data) {
        setCampaigns(result.data);
        
        // Update stats if there's a selected campaign
        if (selectedCampaign) {
          const campaign = result.data.find(c => c.id === selectedCampaign);
          if (campaign) {
            setStats({
              totalCalls: campaign.totalContacts,
              completedCalls: campaign.completedContacts,
              failedCalls: campaign.failedContacts,
            });
          }
        }
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCampaigns();
  }, []);

  useEffect(() => {
    if (selectedCampaign) {
      const campaign = campaigns.find((c) => c.id === selectedCampaign);
      if (campaign) {
        setStats({
          totalCalls: campaign.totalContacts,
          completedCalls: campaign.completedContacts,
          failedCalls: campaign.failedContacts,
        });
      }
    }
  }, [selectedCampaign, campaigns]);

  const handleStart = async () => {
    if (!selectedCampaign) return;
    try {
      setLoading(true);
      setError(null);
      const result = await startCampaign(selectedCampaign);
      if (result.error) {
        setError(result.error);
      } else {
        await loadCampaigns();
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePause = async () => {
    if (!selectedCampaign) return;
    try {
      setLoading(true);
      setError(null);
      const result = await pauseCampaign(selectedCampaign);
      if (result.error) {
        setError(result.error);
      } else {
        await loadCampaigns();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleStop = async () => {
    if (!selectedCampaign) return;
    try {
      setLoading(true);
      setError(null);
      const result = await stopCampaign(selectedCampaign);
      if (result.error) {
        setError(result.error);
      } else {
        await loadCampaigns();
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Phone className="w-5 h-5" />
            Campaign Manager
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-4">
            <Select
              value={selectedCampaign}
              onValueChange={setSelectedCampaign}
              disabled={loading}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a campaign" />
              </SelectTrigger>
              <SelectContent>
                {campaigns.map((campaign) => (
                  <SelectItem key={campaign.id} value={campaign.id}>
                    {campaign.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {selectedCampaign && (
              <div className="grid grid-cols-3 gap-4 p-4 bg-slate-50 rounded-lg">
                <div className="text-center">
                  <div className="text-2xl font-bold">{stats.totalCalls}</div>
                  <div className="text-sm text-slate-600">Total Calls</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {stats.completedCalls}
                  </div>
                  <div className="text-sm text-slate-600">Completed</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-600">
                    {stats.failedCalls}
                  </div>
                  <div className="text-sm text-slate-600">Failed</div>
                </div>
              </div>
            )}
          </div>
        </CardContent>

        <CardFooter className="flex justify-between">
          <Button 
            variant="outline" 
            onClick={loadCampaigns} 
            disabled={loading}
          >
            <RefreshCcw className="w-4 h-4 mr-2" />
            Refresh
          </Button>

          <div className="space-x-2">
            <Button
              variant="default"
              onClick={handleStart}
              disabled={!selectedCampaign || loading}
            >
              <Play className="w-4 h-4 mr-2" />
              Start
            </Button>

            <Button
              variant="secondary"
              onClick={handlePause}
              disabled={!selectedCampaign || loading}
            >
              <Pause className="w-4 h-4 mr-2" />
              Pause
            </Button>

            <Button
              variant="destructive"
              onClick={handleStop}
              disabled={!selectedCampaign || loading}
            >
              <Square className="w-4 h-4 mr-2" />
              Stop
            </Button>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
};

export default CampaignManager;