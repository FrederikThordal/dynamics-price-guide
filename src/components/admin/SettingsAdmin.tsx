import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { supportedCurrencies } from "@/data/seedData";

interface Settings {
  id: string;
  currency_code: string;
  currency_symbol: string;
  currency_name: string;
  yearly_discount: number;
  min_complexity_impact: number;
  max_complexity_impact: number;
  company_name: string;
  pdf_footer: string;
  logo_url?: string;
}

export const SettingsAdmin = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: settings } = useQuery({
    queryKey: ['settings'],
    queryFn: async () => {
      const { data, error } = await supabase.from('settings').select('*').limit(1).single();
      if (error) throw error;
      return data as Settings;
    }
  });

  const updateSettingsMutation = useMutation({
    mutationFn: async (newSettings: Partial<Settings>) => {
      if (!settings) return;
      const { data, error } = await supabase
        .from('settings')
        .update(newSettings)
        .eq('id', settings.id)
        .select();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      toast({ title: "Settings updated successfully" });
    }
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const selectedCurrency = supportedCurrencies.find(
      c => c.code === formData.get('currency_code')
    );
    
    const newSettings = {
      currency_code: formData.get('currency_code') as string,
      currency_symbol: selectedCurrency?.symbol || '$',
      currency_name: selectedCurrency?.name || 'US Dollar',
      yearly_discount: parseInt(formData.get('yearly_discount') as string),
      min_complexity_impact: parseInt(formData.get('min_complexity_impact') as string),
      max_complexity_impact: parseInt(formData.get('max_complexity_impact') as string),
      company_name: formData.get('company_name') as string,
      pdf_footer: formData.get('pdf_footer') as string,
      logo_url: formData.get('logo_url') as string || undefined
    };

    updateSettingsMutation.mutate(newSettings);
  };

  if (!settings) {
    return <div>Loading settings...</div>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>System Settings</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="currency_code">Currency</Label>
              <Select name="currency_code" defaultValue={settings.currency_code}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {supportedCurrencies.map((currency) => (
                    <SelectItem key={currency.code} value={currency.code}>
                      {currency.symbol} {currency.name} ({currency.code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="yearly_discount">Yearly Discount (%)</Label>
              <Input
                id="yearly_discount"
                name="yearly_discount"
                type="number"
                min="0"
                max="100"
                defaultValue={settings.yearly_discount}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="min_complexity_impact">Min Complexity Impact (%)</Label>
              <Input
                id="min_complexity_impact"
                name="min_complexity_impact"
                type="number"
                min="0"
                max="100"
                defaultValue={settings.min_complexity_impact}
                required
              />
            </div>
            <div>
              <Label htmlFor="max_complexity_impact">Max Complexity Impact (%)</Label>
              <Input
                id="max_complexity_impact"
                name="max_complexity_impact"
                type="number"
                min="0"
                max="100"
                defaultValue={settings.max_complexity_impact}
                required
              />
            </div>
          </div>

          <div>
            <Label htmlFor="company_name">Company Name</Label>
            <Input
              id="company_name"
              name="company_name"
              defaultValue={settings.company_name}
              required
            />
          </div>

          <div>
            <Label htmlFor="logo_url">Logo URL (optional)</Label>
            <Input
              id="logo_url"
              name="logo_url"
              type="url"
              defaultValue={settings.logo_url}
              placeholder="https://example.com/logo.png"
            />
          </div>

          <div>
            <Label htmlFor="pdf_footer">PDF Footer</Label>
            <Textarea
              id="pdf_footer"
              name="pdf_footer"
              defaultValue={settings.pdf_footer}
              required
            />
          </div>

          <Button type="submit" className="w-full">
            Save Settings
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};