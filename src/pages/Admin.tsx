import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PackagesAdmin } from "@/components/admin/PackagesAdmin";
import { ComplexityFactorsAdmin } from "@/components/admin/ComplexityFactorsAdmin";
import { SettingsAdmin } from "@/components/admin/SettingsAdmin";
import { ExchangeRatesAdmin } from "@/components/admin/ExchangeRatesAdmin";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

const Admin = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/30">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <Link to="/">
            <Button variant="ghost" className="mb-4">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Pricing Calculator
            </Button>
          </Link>
          <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
          <p className="text-muted-foreground">
            Manage pricing packages, complexity factors, and system settings
          </p>
        </div>

        <Tabs defaultValue="packages" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="packages">Packages</TabsTrigger>
            <TabsTrigger value="complexity">Complexity Factors</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
            <TabsTrigger value="exchange-rates">Exchange Rates</TabsTrigger>
          </TabsList>

          <TabsContent value="packages">
            <Card>
              <CardHeader>
                <CardTitle>Package Management</CardTitle>
                <CardDescription>
                  Create and manage pricing packages with their features
                </CardDescription>
              </CardHeader>
              <CardContent>
                <PackagesAdmin />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="complexity">
            <Card>
              <CardHeader>
                <CardTitle>Complexity Factors</CardTitle>
                <CardDescription>
                  Configure complexity assessment criteria and weights
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ComplexityFactorsAdmin />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings">
            <Card>
              <CardHeader>
                <CardTitle>System Settings</CardTitle>
                <CardDescription>
                  Configure global settings for the pricing tool
                </CardDescription>
              </CardHeader>
              <CardContent>
                <SettingsAdmin />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="exchange-rates">
            <Card>
              <CardHeader>
                <CardTitle>Exchange Rates</CardTitle>
                <CardDescription>
                  Manage currency conversion rates (base currency: DKK)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ExchangeRatesAdmin />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Admin;