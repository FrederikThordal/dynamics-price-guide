import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Trash2, Edit, DollarSign } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { PackageTier } from "@/types/pricing";

interface PackageTiersAdminProps {
  selectedPackageId: string | null;
}

interface DbPackageTier {
  id: string;
  package_id: string;
  min_users: number | null;
  max_users: number | null;
  step_size: number;
  price_per_step: number;
  sort_order: number;
}

export const PackageTiersAdmin = ({ selectedPackageId }: PackageTiersAdminProps) => {
  const [editingTier, setEditingTier] = useState<DbPackageTier | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: tiers = [] } = useQuery({
    queryKey: ['package-tiers', selectedPackageId],
    queryFn: async () => {
      if (!selectedPackageId) return [];
      const { data, error } = await supabase
        .from('package_tiers')
        .select('*')
        .eq('package_id', selectedPackageId)
        .order('sort_order');
      if (error) throw error;
      return data as DbPackageTier[];
    },
    enabled: !!selectedPackageId
  });

  const createTierMutation = useMutation({
    mutationFn: async (tier: Omit<DbPackageTier, 'id'>) => {
      const { data, error } = await supabase
        .from('package_tiers')
        .insert([tier])
        .select();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['package-tiers'] });
      queryClient.invalidateQueries({ queryKey: ['packages'] });
      setIsDialogOpen(false);
      setEditingTier(null);
      toast({ title: "Tier created successfully" });
    }
  });

  const updateTierMutation = useMutation({
    mutationFn: async (tier: DbPackageTier) => {
      const { data, error } = await supabase
        .from('package_tiers')
        .update(tier)
        .eq('id', tier.id)
        .select();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['package-tiers'] });
      queryClient.invalidateQueries({ queryKey: ['packages'] });
      setIsDialogOpen(false);
      setEditingTier(null);
      toast({ title: "Tier updated successfully" });
    }
  });

  const deleteTierMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('package_tiers').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['package-tiers'] });
      queryClient.invalidateQueries({ queryKey: ['packages'] });
      toast({ title: "Tier deleted successfully" });
    }
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const minUsers = formData.get('min_users') as string;
    const maxUsers = formData.get('max_users') as string;
    
    const tier = {
      package_id: selectedPackageId!,
      min_users: minUsers ? parseInt(minUsers) : null,
      max_users: maxUsers ? parseInt(maxUsers) : null,
      step_size: parseInt(formData.get('step_size') as string),
      price_per_step: parseInt(formData.get('price_per_step') as string),
      sort_order: parseInt(formData.get('sort_order') as string)
    };

    if (editingTier) {
      updateTierMutation.mutate({ ...tier, id: editingTier.id });
    } else {
      createTierMutation.mutate(tier);
    }
  };

  const formatPrice = (cents: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(cents / 100);
  };

  const formatUserRange = (minUsers: number | null, maxUsers: number | null) => {
    if (minUsers === null && maxUsers !== null) {
      return `≤ ${maxUsers.toLocaleString()}`;
    } else if (minUsers !== null && maxUsers === null) {
      return `${minUsers.toLocaleString()}+`;
    } else if (minUsers !== null && maxUsers !== null) {
      return `${minUsers.toLocaleString()} - ${maxUsers.toLocaleString()}`;
    }
    return 'All users';
  };

  if (!selectedPackageId) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            Pricing Tiers
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Select a package to manage its pricing tiers.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            Pricing Tiers
          </CardTitle>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => setEditingTier(null)}>
                <Plus className="mr-2 h-4 w-4" />
                Add Tier
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingTier ? 'Edit Tier' : 'Create Tier'}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="min_users">Min Users (optional)</Label>
                    <Input
                      id="min_users"
                      name="min_users"
                      type="number"
                      min="0"
                      defaultValue={editingTier?.min_users || ''}
                      placeholder="Leave empty for no minimum"
                    />
                  </div>
                  <div>
                    <Label htmlFor="max_users">Max Users (optional)</Label>
                    <Input
                      id="max_users"
                      name="max_users"
                      type="number"
                      min="1"
                      defaultValue={editingTier?.max_users || ''}
                      placeholder="Leave empty for unlimited"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="step_size">Step Size</Label>
                    <Input
                      id="step_size"
                      name="step_size"
                      type="number"
                      min="1"
                      defaultValue={editingTier?.step_size || 100}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="price_per_step">Price per Step (cents)</Label>
                    <Input
                      id="price_per_step"
                      name="price_per_step"
                      type="number"
                      min="0"
                      defaultValue={editingTier?.price_per_step || 2500}
                      required
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="sort_order">Sort Order</Label>
                  <Input
                    id="sort_order"
                    name="sort_order"
                    type="number"
                    min="0"
                    defaultValue={editingTier?.sort_order || (tiers.length + 1)}
                    required
                  />
                </div>
                <Button type="submit" className="w-full">
                  {editingTier ? 'Update' : 'Create'} Tier
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        {tiers.length === 0 ? (
          <p className="text-muted-foreground text-center py-6">
            No pricing tiers configured for this package.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User Range</TableHead>
                <TableHead>Step Size</TableHead>
                <TableHead>Price per Step</TableHead>
                <TableHead>Sort Order</TableHead>
                <TableHead className="w-[100px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tiers.map((tier) => (
                <TableRow key={tier.id}>
                  <TableCell className="font-medium">
                    {formatUserRange(tier.min_users, tier.max_users)}
                  </TableCell>
                  <TableCell>{tier.step_size.toLocaleString()}</TableCell>
                  <TableCell>{formatPrice(tier.price_per_step)}</TableCell>
                  <TableCell>{tier.sort_order}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setEditingTier(tier);
                          setIsDialogOpen(true);
                        }}
                      >
                        <Edit className="h-3 w-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => deleteTierMutation.mutate(tier.id)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
};