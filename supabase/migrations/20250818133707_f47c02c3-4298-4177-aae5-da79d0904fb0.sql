-- Create exchange rates table for currency conversion
CREATE TABLE IF NOT EXISTS public.exchange_rates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  from_currency TEXT NOT NULL DEFAULT 'DKK',
  to_currency TEXT NOT NULL,
  rate DECIMAL(10,6) NOT NULL,
  last_updated TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(from_currency, to_currency)
);

-- Enable RLS
ALTER TABLE public.exchange_rates ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Anyone can view exchange rates" ON public.exchange_rates FOR SELECT USING (true);
CREATE POLICY "Anyone can create exchange rates" ON public.exchange_rates FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update exchange rates" ON public.exchange_rates FOR UPDATE USING (true);
CREATE POLICY "Anyone can delete exchange rates" ON public.exchange_rates FOR DELETE USING (true);

-- Create trigger for updated_at
CREATE TRIGGER update_exchange_rates_updated_at
  BEFORE UPDATE ON public.exchange_rates
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Insert current exchange rates (DKK as base currency)
INSERT INTO public.exchange_rates (from_currency, to_currency, rate) VALUES
('DKK', 'DKK', 1.000000),  -- DKK to DKK (base)
('DKK', 'USD', 0.142857),  -- 1 DKK = ~0.143 USD
('DKK', 'GBP', 0.114286),  -- 1 DKK = ~0.114 GBP  
('DKK', 'SEK', 1.542857),  -- 1 DKK = ~1.543 SEK
('DKK', 'NOK', 1.571429)   -- 1 DKK = ~1.571 NOK
ON CONFLICT (from_currency, to_currency) DO UPDATE SET
  rate = EXCLUDED.rate,
  last_updated = now();