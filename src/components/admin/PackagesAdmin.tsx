import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Plus, Trash2, Edit } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { PackageTiersAdmin } from "./PackageTiersAdmin";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface Package {
  id: string;
  name: string;
  recommended: boolean;
  min_monthly_fee: number;
  price_per_100: number;
  price_per_500: number;
  price_per_10k: number;
  status: 'active' | 'hidden';
}

interface Feature {
  id: string;
  package_id: string;
  feature_id: string;
  name: string;
  quantity: number;
  unit: string;
  period: 'month' | 'year' | 'one-time' | 'none';
  notes?: string;
}

export const PackagesAdmin = () => {
  const [selectedPackage, setSelectedPackage] = useState<Package | null>(null);
  const [isPackageDialogOpen, setIsPackageDialogOpen] = useState(false);
  const [isFeatureDialogOpen, setIsFeatureDialogOpen] = useState(false);
  const [editingFeature, setEditingFeature] = useState<Feature | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: packages = [] } = useQuery({
    queryKey: ['packages'],
    queryFn: async () => {
      const { data, error } = await supabase.from('packages').select('*').order('name');
      if (error) throw error;
      return data as Package[];
    }
  });

  const { data: features = [] } = useQuery({
    queryKey: ['features', selectedPackage?.id],
    queryFn: async () => {
      if (!selectedPackage) return [];
      const { data, error } = await supabase
        .from('features')
        .select('*')
        .eq('package_id', selectedPackage.id);
      if (error) throw error;
      return data as Feature[];
    },
    enabled: !!selectedPackage
  });

  const createPackageMutation = useMutation({
    mutationFn: async (pkg: Omit<Package, 'id'> & { id: string }) => {
      const { data, error } = await supabase.from('packages').insert([pkg]).select();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['packages'] });
      setIsPackageDialogOpen(false);
      toast({ title: "Package created successfully" });
    }
  });

  const updatePackageMutation = useMutation({
    mutationFn: async (pkg: Package) => {
      const { data, error } = await supabase
        .from('packages')
        .update(pkg)
        .eq('id', pkg.id)
        .select();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['packages'] });
      setIsPackageDialogOpen(false);
      toast({ title: "Package updated successfully" });
    }
  });

  const deletePackageMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('packages').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['packages'] });
      setSelectedPackage(null);
      toast({ title: "Package deleted successfully" });
    }
  });

  const createFeatureMutation = useMutation({
    mutationFn: async (feature: Omit<Feature, 'id'>) => {
      const { data, error } = await supabase.from('features').insert([feature]).select();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['features'] });
      setIsFeatureDialogOpen(false);
      setEditingFeature(null);
      toast({ title: "Feature saved successfully" });
    }
  });

  const updateFeatureMutation = useMutation({
    mutationFn: async (feature: Feature) => {
      const { data, error } = await supabase
        .from('features')
        .update(feature)
        .eq('id', feature.id)
        .select();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['features'] });
      setIsFeatureDialogOpen(false);
      setEditingFeature(null);
      toast({ title: "Feature updated successfully" });
    }
  });

  const deleteFeatureMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('features').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['features'] });
      toast({ title: "Feature deleted successfully" });
    }
  });

  const handlePackageSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const pkg = {
      id: formData.get('id') as string,
      name: formData.get('name') as string,
      recommended: formData.get('recommended') === 'on',
      min_monthly_fee: parseInt(formData.get('min_monthly_fee') as string),
      price_per_100: parseInt(formData.get('price_per_100') as string),
      price_per_500: parseInt(formData.get('price_per_500') as string),
      price_per_10k: parseInt(formData.get('price_per_10k') as string),
      status: formData.get('status') as 'active' | 'hidden'
    };

    if (selectedPackage) {
      updatePackageMutation.mutate({ ...pkg, id: selectedPackage.id });
    } else {
      createPackageMutation.mutate(pkg);
    }
  };

  const handleFeatureSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const feature = {
      package_id: selectedPackage!.id,
      feature_id: formData.get('feature_id') as string,
      name: formData.get('name') as string,
      quantity: parseInt(formData.get('quantity') as string),
      unit: formData.get('unit') as string,
      period: formData.get('period') as 'month' | 'year' | 'one-time' | 'none',
      notes: formData.get('notes') as string || undefined
    };

    if (editingFeature) {
      updateFeatureMutation.mutate({ ...feature, id: editingFeature.id });
    } else {
      createFeatureMutation.mutate(feature);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Packages</h3>
        <Dialog open={isPackageDialogOpen} onOpenChange={setIsPackageDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setSelectedPackage(null)}>
              <Plus className="mr-2 h-4 w-4" />
              Add Package
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{selectedPackage ? 'Edit Package' : 'Create Package'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handlePackageSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="id">Package ID</Label>
                  <Input
                    id="id"
                    name="id"
                    defaultValue={selectedPackage?.id}
                    disabled={!!selectedPackage}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="name">Name</Label>
                  <Input id="name" name="name" defaultValue={selectedPackage?.name} required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="recommended"
                    name="recommended"
                    defaultChecked={selectedPackage?.recommended}
                  />
                  <Label htmlFor="recommended">Recommended</Label>
                </div>
                <div>
                  <Label htmlFor="status">Status</Label>
                  <Select name="status" defaultValue={selectedPackage?.status || 'active'}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="hidden">Hidden</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="min_monthly_fee">Min Monthly Fee (cents)</Label>
                  <Input
                    id="min_monthly_fee"
                    name="min_monthly_fee"
                    type="number"
                    defaultValue={selectedPackage?.min_monthly_fee}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="price_per_100">Price per 100 users (cents)</Label>
                  <Input
                    id="price_per_100"
                    name="price_per_100"
                    type="number"
                    defaultValue={selectedPackage?.price_per_100}
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="price_per_500">Price per 500 users (cents)</Label>
                  <Input
                    id="price_per_500"
                    name="price_per_500"
                    type="number"
                    defaultValue={selectedPackage?.price_per_500}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="price_per_10k">Price per 10k users (cents)</Label>
                  <Input
                    id="price_per_10k"
                    name="price_per_10k"
                    type="number"
                    defaultValue={selectedPackage?.price_per_10k}
                    required
                  />
                </div>
              </div>
              <Button type="submit" className="w-full">
                {selectedPackage ? 'Update' : 'Create'} Package
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h4 className="font-medium mb-4">Available Packages</h4>
          <div className="space-y-2">
            {packages.map((pkg) => (
              <Card
                key={pkg.id}
                className={`cursor-pointer transition-colors ${
                  selectedPackage?.id === pkg.id ? 'ring-2 ring-primary' : ''
                }`}
                onClick={() => setSelectedPackage(pkg)}
              >
                <CardContent className="p-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <h5 className="font-medium">{pkg.name}</h5>
                      <p className="text-sm text-muted-foreground">
                        Min: ${(pkg.min_monthly_fee / 100).toFixed(0)}/mo
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedPackage(pkg);
                          setIsPackageDialogOpen(true);
                        }}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={(e) => {
                          e.stopPropagation();
                          deletePackageMutation.mutate(pkg.id);
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <div>
          {selectedPackage && (
            <Tabs defaultValue="features" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="features">Features</TabsTrigger>
                <TabsTrigger value="pricing">Pricing Tiers</TabsTrigger>
              </TabsList>
              
              <TabsContent value="features" className="space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="font-medium">Features for {selectedPackage.name}</h4>
                  <Dialog open={isFeatureDialogOpen} onOpenChange={setIsFeatureDialogOpen}>
                    <DialogTrigger asChild>
                      <Button
                        size="sm"
                        onClick={() => setEditingFeature(null)}
                      >
                        <Plus className="mr-2 h-4 w-4" />
                        Add Feature
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>{editingFeature ? 'Edit Feature' : 'Add Feature'}</DialogTitle>
                      </DialogHeader>
                      <form onSubmit={handleFeatureSubmit} className="space-y-4">
                        <div>
                          <Label htmlFor="feature_id">Feature ID</Label>
                          <Input
                            id="feature_id"
                            name="feature_id"
                            defaultValue={editingFeature?.feature_id}
                            required
                          />
                        </div>
                        <div>
                          <Label htmlFor="name">Feature Name</Label>
                          <Input
                            id="name"
                            name="name"
                            defaultValue={editingFeature?.name}
                            required
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="quantity">Quantity</Label>
                            <Input
                              id="quantity"
                              name="quantity"
                              type="number"
                              defaultValue={editingFeature?.quantity}
                              required
                            />
                          </div>
                          <div>
                            <Label htmlFor="unit">Unit</Label>
                            <Input
                              id="unit"
                              name="unit"
                              defaultValue={editingFeature?.unit}
                              required
                            />
                          </div>
                        </div>
                        <div>
                          <Label htmlFor="period">Period</Label>
                          <Select name="period" defaultValue={editingFeature?.period || 'month'}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="month">Month</SelectItem>
                              <SelectItem value="year">Year</SelectItem>
                              <SelectItem value="one-time">One-time</SelectItem>
                              <SelectItem value="none">None</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label htmlFor="notes">Notes (optional)</Label>
                          <Input
                            id="notes"
                            name="notes"
                            defaultValue={editingFeature?.notes}
                          />
                        </div>
                        <Button type="submit" className="w-full">
                          {editingFeature ? 'Update' : 'Add'} Feature
                        </Button>
                      </form>
                    </DialogContent>
                  </Dialog>
                </div>
                <div className="space-y-2">
                  {features.map((feature) => (
                    <Card key={feature.id}>
                      <CardContent className="p-3">
                        <div className="flex justify-between items-center">
                          <div>
                            <h6 className="font-medium">{feature.name}</h6>
                            <p className="text-sm text-muted-foreground">
                              {feature.quantity} {feature.unit} / {feature.period}
                            </p>
                          </div>
                          <div className="flex gap-1">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setEditingFeature(feature);
                                setIsFeatureDialogOpen(true);
                              }}
                            >
                              <Edit className="h-3 w-3" />
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => deleteFeatureMutation.mutate(feature.id)}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>
              
              <TabsContent value="pricing">
                <PackageTiersAdmin selectedPackageId={selectedPackage.id} />
              </TabsContent>
            </Tabs>
          )}
        </div>
      </div>
    </div>
  );
};