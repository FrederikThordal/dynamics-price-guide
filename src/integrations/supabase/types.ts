export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.4"
  }
  public: {
    Tables: {
      complexity_factors: {
        Row: {
          created_at: string
          description: string
          id: string
          labels: Json
          name: string
          scale: number
          updated_at: string
          weight: number
        }
        Insert: {
          created_at?: string
          description: string
          id: string
          labels: Json
          name: string
          scale: number
          updated_at?: string
          weight: number
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          labels?: Json
          name?: string
          scale?: number
          updated_at?: string
          weight?: number
        }
        Relationships: []
      }
      exchange_rates: {
        Row: {
          created_at: string
          from_currency: string
          id: string
          last_updated: string
          rate: number
          to_currency: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          from_currency?: string
          id?: string
          last_updated?: string
          rate: number
          to_currency: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          from_currency?: string
          id?: string
          last_updated?: string
          rate?: number
          to_currency?: string
          updated_at?: string
        }
        Relationships: []
      }
      features: {
        Row: {
          created_at: string
          dynamic_formula: string | null
          feature_id: string
          id: string
          is_dynamic: boolean | null
          name: string
          notes: string | null
          package_id: string
          period: string
          quantity: number
          unit: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          dynamic_formula?: string | null
          feature_id: string
          id?: string
          is_dynamic?: boolean | null
          name: string
          notes?: string | null
          package_id: string
          period: string
          quantity: number
          unit: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          dynamic_formula?: string | null
          feature_id?: string
          id?: string
          is_dynamic?: boolean | null
          name?: string
          notes?: string | null
          package_id?: string
          period?: string
          quantity?: number
          unit?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "features_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "packages"
            referencedColumns: ["id"]
          },
        ]
      }
      offers: {
        Row: {
          assessment_data: Json | null
          business_case_data: Json | null
          created_at: string
          customer_name: string | null
          enabled_services: Json
          id: string
          pricing_data: Json
          service_units: Json
          title: string
          updated_at: string
        }
        Insert: {
          assessment_data?: Json | null
          business_case_data?: Json | null
          created_at?: string
          customer_name?: string | null
          enabled_services: Json
          id?: string
          pricing_data: Json
          service_units: Json
          title: string
          updated_at?: string
        }
        Update: {
          assessment_data?: Json | null
          business_case_data?: Json | null
          created_at?: string
          customer_name?: string | null
          enabled_services?: Json
          id?: string
          pricing_data?: Json
          service_units?: Json
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      package_tiers: {
        Row: {
          created_at: string
          id: string
          max_users: number | null
          min_users: number | null
          package_id: string
          price_per_step: number
          sort_order: number
          step_size: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          max_users?: number | null
          min_users?: number | null
          package_id: string
          price_per_step: number
          sort_order?: number
          step_size: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          max_users?: number | null
          min_users?: number | null
          package_id?: string
          price_per_step?: number
          sort_order?: number
          step_size?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "package_tiers_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "packages"
            referencedColumns: ["id"]
          },
        ]
      }
      packages: {
        Row: {
          created_at: string
          id: string
          min_monthly_fee: number
          name: string
          price_per_100: number
          price_per_10k: number
          price_per_500: number
          recommended: boolean
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id: string
          min_monthly_fee: number
          name: string
          price_per_100: number
          price_per_10k: number
          price_per_500: number
          recommended?: boolean
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          min_monthly_fee?: number
          name?: string
          price_per_100?: number
          price_per_10k?: number
          price_per_500?: number
          recommended?: boolean
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          email: string
          full_name: string | null
          id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          email: string
          full_name?: string | null
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string | null
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      service_pricing: {
        Row: {
          base_monthly_eur: number | null
          category: string
          created_at: string
          id: string
          is_active: boolean
          note: string | null
          service_id: string
          title: string
          updated_at: string
          variable_config: Json | null
        }
        Insert: {
          base_monthly_eur?: number | null
          category: string
          created_at?: string
          id?: string
          is_active?: boolean
          note?: string | null
          service_id: string
          title: string
          updated_at?: string
          variable_config?: Json | null
        }
        Update: {
          base_monthly_eur?: number | null
          category?: string
          created_at?: string
          id?: string
          is_active?: boolean
          note?: string | null
          service_id?: string
          title?: string
          updated_at?: string
          variable_config?: Json | null
        }
        Relationships: []
      }
      settings: {
        Row: {
          company_name: string
          created_at: string
          currency_code: string
          currency_name: string
          currency_symbol: string
          id: string
          logo_url: string | null
          max_complexity_impact: number
          min_complexity_impact: number
          pdf_footer: string
          updated_at: string
          yearly_discount: number
        }
        Insert: {
          company_name?: string
          created_at?: string
          currency_code?: string
          currency_name?: string
          currency_symbol?: string
          id?: string
          logo_url?: string | null
          max_complexity_impact?: number
          min_complexity_impact?: number
          pdf_footer?: string
          updated_at?: string
          yearly_discount?: number
        }
        Update: {
          company_name?: string
          created_at?: string
          currency_code?: string
          currency_name?: string
          currency_symbol?: string
          id?: string
          logo_url?: string | null
          max_complexity_impact?: number
          min_complexity_impact?: number
          pdf_footer?: string
          updated_at?: string
          yearly_discount?: number
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      calculate_dynamic_feature_quantity: {
        Args: { formula: string; monthly_cost?: number; user_count: number }
        Returns: number
      }
      get_public_pricing_data: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_admin: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
