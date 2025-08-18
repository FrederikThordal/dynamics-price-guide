import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Trash2, Edit, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

interface ExchangeRate {
  id: string;
  from_currency: string;
  to_currency: string;
  rate: number;
  last_updated: string;
}

export const ExchangeRatesAdmin = () => {
  const [editingRate, setEditingRate] = useState<ExchangeRate | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: rates = [] } = useQuery({
    queryKey: ['exchange-rates-admin'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('exchange_rates')
        .select('*')
        .order('to_currency');
      if (error) throw error;
      return data as ExchangeRate[];
    }
  });

  const updateRateMutation = useMutation({
    mutationFn: async (rate: { id: string; rate: number }) => {
      const { data, error } = await supabase
        .from('exchange_rates')
        .update({ 
          rate: rate.rate,
          last_updated: new Date().toISOString()
        })
        .eq('id', rate.id)
        .select();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exchange-rates-admin'] });
      queryClient.invalidateQueries({ queryKey: ['exchange-rates'] });
      setIsDialogOpen(false);
      setEditingRate(null);
      toast({ title: "Exchange rate updated successfully" });
    }
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const rate = parseFloat(formData.get('rate') as string);
    
    if (editingRate) {
      updateRateMutation.mutate({ id: editingRate.id, rate });
    }
  };

  const formatRate = (rate: number) => {
    return rate.toFixed(6);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle className="flex items-center gap-2">
            <RefreshCw className="h-5 w-5" />
            Exchange Rates (Base: DKK)
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>From</TableHead>
              <TableHead>To</TableHead>
              <TableHead>Rate</TableHead>
              <TableHead>Last Updated</TableHead>
              <TableHead className="w-[100px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rates.map((rate) => (
              <TableRow key={rate.id}>
                <TableCell className="font-medium">{rate.from_currency}</TableCell>
                <TableCell>{rate.to_currency}</TableCell>
                <TableCell>{formatRate(rate.rate)}</TableCell>
                <TableCell>{formatDate(rate.last_updated)}</TableCell>
                <TableCell>
                  <Dialog open={isDialogOpen && editingRate?.id === rate.id} onOpenChange={(open) => {
                    setIsDialogOpen(open);
                    if (!open) setEditingRate(null);
                  }}>
                    <DialogTrigger asChild>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setEditingRate(rate);
                          setIsDialogOpen(true);
                        }}
                      >
                        <Edit className="h-3 w-3" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Edit Exchange Rate</DialogTitle>
                      </DialogHeader>
                      <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                          <Label>From Currency</Label>
                          <Input value={rate.from_currency} disabled />
                        </div>
                        <div>
                          <Label>To Currency</Label>
                          <Input value={rate.to_currency} disabled />
                        </div>
                        <div>
                          <Label htmlFor="rate">Exchange Rate</Label>
                          <Input
                            id="rate"
                            name="rate"
                            type="number"
                            step="0.000001"
                            min="0"
                            defaultValue={rate.rate}
                            required
                          />
                          <p className="text-sm text-muted-foreground mt-1">
                            How much 1 {rate.from_currency} equals in {rate.to_currency}
                          </p>
                        </div>
                        <Button type="submit" className="w-full">
                          Update Rate
                        </Button>
                      </form>
                    </DialogContent>
                  </Dialog>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        
        <div className="mt-4 p-4 bg-muted rounded-lg">
          <h4 className="font-medium mb-2">Currency Conversion Info</h4>
          <p className="text-sm text-muted-foreground">
            All package prices are stored in Danish Kroner (DKK) as the base currency. 
            When users select a different currency, prices are automatically converted using these exchange rates.
          </p>
        </div>
      </CardContent>
    </Card>
  );
};