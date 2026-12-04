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
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      orders: {
        Row: {
          color: string
          created_at: string
          created_by_role: string
          customer_name: string
          delivery_address: string
          designer_notes: string
          dispatch_date: string | null
          email: string
          fabric: string
          id: string
          items: NonNullable<Json>
          mockup_files: NonNullable<Json>
          mockup_url: string
          order_no: string
          phone: string
          print_files: NonNullable<Json>
          print_files_url: string
          product_type: string
          sales_agent_name: string
          sales_notes: string
          shipping_company: string
          sizes: NonNullable<Json>
          stage: string
          tracking_number: string
          updated_at: string
          vendor_notes: string
        }
        ComputedFields: never
        Insert: {
          color?: string
          created_at?: string
          created_by_role?: string
          customer_name?: string
          delivery_address?: string
          designer_notes?: string
          dispatch_date?: string | null
          email?: string
          fabric?: string
          id?: string
          items?: NonNullable<Json>
          mockup_files?: NonNullable<Json>
          mockup_url?: string
          order_no?: string
          phone?: string
          print_files?: NonNullable<Json>
          print_files_url?: string
          product_type?: string
          sales_agent_name?: string
          sales_notes?: string
          shipping_company?: string
          sizes?: NonNullable<Json>
          stage?: string
          tracking_number?: string
          updated_at?: string
          vendor_notes?: string
        }
        Update: {
          color?: string
          created_at?: string
          created_by_role?: string
          customer_name?: string
          delivery_address?: string
          designer_notes?: string
          dispatch_date?: string | null
          email?: string
          fabric?: string
          id?: string
          items?: NonNullable<Json>
          mockup_files?: NonNullable<Json>
          mockup_url?: string
          order_no?: string
          phone?: string
          print_files?: NonNullable<Json>
          print_files_url?: string
          product_type?: string
          sales_agent_name?: string
          sales_notes?: string
          shipping_company?: string
          sizes?: NonNullable<Json>
          stage?: string
          tracking_number?: string
          updated_at?: string
          vendor_notes?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      dsx_create_order: {
        Args: { p_items: Json; p_role: string; p_token: string }
        Returns: {
          color: string
          created_at: string
          created_by_role: string
          customer_name: string
          delivery_address: string
          designer_notes: string
          dispatch_date: string | null
          email: string
          fabric: string
          id: string
          items: NonNullable<Json>
          mockup_files: NonNullable<Json>
          mockup_url: string
          order_no: string
          phone: string
          print_files: NonNullable<Json>
          print_files_url: string
          product_type: string
          sales_agent_name: string
          sales_notes: string
          shipping_company: string
          sizes: NonNullable<Json>
          stage: string
          tracking_number: string
          updated_at: string
          vendor_notes: string
        }
        SetofOptions: {
          from: "*"
          to: "orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      dsx_delete_order: {
        Args: { p_id: string; p_token: string }
        Returns: undefined
      }
      dsx_get_order: {
        Args: { p_id: string; p_token: string }
        Returns: {
          color: string
          created_at: string
          created_by_role: string
          customer_name: string
          delivery_address: string
          designer_notes: string
          dispatch_date: string | null
          email: string
          fabric: string
          id: string
          items: NonNullable<Json>
          mockup_files: NonNullable<Json>
          mockup_url: string
          order_no: string
          phone: string
          print_files: NonNullable<Json>
          print_files_url: string
          product_type: string
          sales_agent_name: string
          sales_notes: string
          shipping_company: string
          sizes: NonNullable<Json>
          stage: string
          tracking_number: string
          updated_at: string
          vendor_notes: string
        }[]
        SetofOptions: {
          from: "*"
          to: "orders"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      dsx_list_orders: {
        Args: { p_token: string }
        Returns: {
          color: string
          created_at: string
          created_by_role: string
          customer_name: string
          delivery_address: string
          designer_notes: string
          dispatch_date: string | null
          email: string
          fabric: string
          id: string
          items: NonNullable<Json>
          mockup_files: NonNullable<Json>
          mockup_url: string
          order_no: string
          phone: string
          print_files: NonNullable<Json>
          print_files_url: string
          product_type: string
          sales_agent_name: string
          sales_notes: string
          shipping_company: string
          sizes: NonNullable<Json>
          stage: string
          tracking_number: string
          updated_at: string
          vendor_notes: string
        }[]
        SetofOptions: {
          from: "*"
          to: "orders"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      dsx_register_token: { Args: { p_token: string }; Returns: boolean }
      dsx_request_has_token: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      dsx_update_order: {
        Args: { p_id: string; p_patch: Json; p_token: string }
        Returns: {
          color: string
          created_at: string
          created_by_role: string
          customer_name: string
          delivery_address: string
          designer_notes: string
          dispatch_date: string | null
          email: string
          fabric: string
          id: string
          items: NonNullable<Json>
          mockup_files: NonNullable<Json>
          mockup_url: string
          order_no: string
          phone: string
          print_files: NonNullable<Json>
          print_files_url: string
          product_type: string
          sales_agent_name: string
          sales_notes: string
          shipping_company: string
          sizes: NonNullable<Json>
          stage: string
          tracking_number: string
          updated_at: string
          vendor_notes: string
        }
        SetofOptions: {
          from: "*"
          to: "orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
    }
    Enums: {
      [_ in never]: never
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
