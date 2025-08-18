import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Trash2, Edit } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

interface ComplexityFactor {
  id: string;
  name: string;
  scale: number;
  weight: number;
  description: string;
  labels: string[];
}

export const ComplexityFactorsAdmin = () => {
  const [selectedFactor, setSelectedFactor] = useState<ComplexityFactor | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: factors = [] } = useQuery({
    queryKey: ['complexity-factors'],
    queryFn: async () => {
      const { data, error } = await supabase.from('complexity_factors').select('*').order('name');
      if (error) throw error;
      return data.map(factor => ({
        ...factor,
        labels: Array.isArray(factor.labels) ? factor.labels : JSON.parse(factor.labels as string || '[]')
      })) as ComplexityFactor[];
    }
  });

  const createFactorMutation = useMutation({
    mutationFn: async (factor: Omit<ComplexityFactor, 'id'> & { id: string }) => {
      const { data, error } = await supabase
        .from('complexity_factors')
        .insert([{ ...factor, labels: JSON.stringify(factor.labels) }])
        .select();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['complexity-factors'] });
      setIsDialogOpen(false);
      setSelectedFactor(null);
      toast({ title: "Complexity factor created successfully" });
    }
  });

  const updateFactorMutation = useMutation({
    mutationFn: async (factor: ComplexityFactor) => {
      const { data, error } = await supabase
        .from('complexity_factors')
        .update({ ...factor, labels: JSON.stringify(factor.labels) })
        .eq('id', factor.id)
        .select();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['complexity-factors'] });
      setIsDialogOpen(false);
      setSelectedFactor(null);
      toast({ title: "Complexity factor updated successfully" });
    }
  });

  const deleteFactorMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('complexity_factors').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['complexity-factors'] });
      toast({ title: "Complexity factor deleted successfully" });
    }
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const labelsText = formData.get('labels') as string;
    const labels = labelsText.split('\n').map(label => label.trim()).filter(label => label);
    
    const factor = {
      id: formData.get('id') as string,
      name: formData.get('name') as string,
      scale: parseInt(formData.get('scale') as string),
      weight: parseFloat(formData.get('weight') as string),
      description: formData.get('description') as string,
      labels
    };

    if (selectedFactor) {
      updateFactorMutation.mutate({ ...factor, id: selectedFactor.id });
    } else {
      createFactorMutation.mutate(factor);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Complexity Factors</h3>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setSelectedFactor(null)}>
              <Plus className="mr-2 h-4 w-4" />
              Add Factor
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{selectedFactor ? 'Edit Factor' : 'Create Factor'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="id">Factor ID</Label>
                  <Input
                    id="id"
                    name="id"
                    defaultValue={selectedFactor?.id}
                    disabled={!!selectedFactor}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="name">Name</Label>
                  <Input id="name" name="name" defaultValue={selectedFactor?.name} required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="scale">Scale (1-5)</Label>
                  <Input
                    id="scale"
                    name="scale"
                    type="number"
                    min="1"
                    max="10"
                    defaultValue={selectedFactor?.scale}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="weight">Weight (0.0-1.0)</Label>
                  <Input
                    id="weight"
                    name="weight"
                    type="number"
                    step="0.01"
                    min="0"
                    max="1"
                    defaultValue={selectedFactor?.weight}
                    required
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  name="description"
                  defaultValue={selectedFactor?.description}
                  required
                />
              </div>
              <div>
                <Label htmlFor="labels">Labels (one per line)</Label>
                <Textarea
                  id="labels"
                  name="labels"
                  placeholder="Enter labels for each scale level, one per line"
                  defaultValue={selectedFactor?.labels?.join('\n')}
                  required
                />
                <p className="text-sm text-muted-foreground mt-1">
                  Enter {selectedFactor?.scale || 5} labels, one for each scale level
                </p>
              </div>
              <Button type="submit" className="w-full">
                {selectedFactor ? 'Update' : 'Create'} Factor
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {factors.map((factor) => (
          <Card key={factor.id}>
            <CardHeader className="pb-3">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-base">{factor.name}</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Scale: 1-{factor.scale} | Weight: {(factor.weight * 100).toFixed(0)}%
                  </p>
                </div>
                <div className="flex gap-1">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setSelectedFactor(factor);
                      setIsDialogOpen(true);
                    }}
                  >
                    <Edit className="h-3 w-3" />
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => deleteFactorMutation.mutate(factor.id)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-sm mb-3">{factor.description}</p>
              <div className="space-y-1">
                <p className="text-sm font-medium">Scale Labels:</p>
                {factor.labels.map((label, index) => (
                  <p key={index} className="text-xs text-muted-foreground">
                    {index + 1}: {label}
                  </p>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};