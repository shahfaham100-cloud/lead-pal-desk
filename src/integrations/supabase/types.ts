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
      app_user_roles: {
        Row: {
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          role: string
          user_id: string
        }
        Update: {
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "app_user_roles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "app_users"
            referencedColumns: ["id"]
          },
        ]
      }
      app_users: {
        Row: {
          created_at: string
          email: string
          full_name: string
          id: string
          password_hash: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          full_name?: string
          id?: string
          password_hash?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          password_hash?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      orders: {
        Row: {
          color: string
          created_at: string
          created_by_id: string | null
          created_by_name: string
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
          shipping_type: string
          sizes: NonNullable<Json>
          stage: string
          tracking_number: string
          updated_at: string
          updated_by_name: string
          updated_by_role: string
          vendor_notes: string
        }
        ComputedFields: never
        Insert: {
          color?: string
          created_at?: string
          created_by_id?: string | null
          created_by_name?: string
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
          shipping_type?: string
          sizes?: NonNullable<Json>
          stage?: string
          tracking_number?: string
          updated_at?: string
          updated_by_name?: string
          updated_by_role?: string
          vendor_notes?: string
        }
        Update: {
          color?: string
          created_at?: string
          created_by_id?: string | null
          created_by_name?: string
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
          shipping_type?: string
          sizes?: NonNullable<Json>
          stage?: string
          tracking_number?: string
          updated_at?: string
          updated_by_name?: string
          updated_by_role?: string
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
          created_by_id: string | null
          created_by_name: string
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
          shipping_type: string
          sizes: NonNullable<Json>
          stage: string
          tracking_number: string
          updated_at: string
          updated_by_name: string
          updated_by_role: string
          vendor_notes: string
        }
        SetofOptions: {
          from: "*"
          to: "orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      dsx_create_order_by: {
        Args: {
          p_items: Json
          p_role: string
          p_token: string
          p_user_id: string
          p_user_name: string
        }
        Returns: {
          color: string
          created_at: string
          created_by_id: string | null
          created_by_name: string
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
          shipping_type: string
          sizes: NonNullable<Json>
          stage: string
          tracking_number: string
          updated_at: string
          updated_by_name: string
          updated_by_role: string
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
          created_by_id: string | null
          created_by_name: string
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
          shipping_type: string
          sizes: NonNullable<Json>
          stage: string
          tracking_number: string
          updated_at: string
          updated_by_name: string
          updated_by_role: string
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
          created_by_id: string | null
          created_by_name: string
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
          shipping_type: string
          sizes: NonNullable<Json>
          stage: string
          tracking_number: string
          updated_at: string
          updated_by_name: string
          updated_by_role: string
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
          created_by_id: string | null
          created_by_name: string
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
          shipping_type: string
          sizes: NonNullable<Json>
          stage: string
          tracking_number: string
          updated_at: string
          updated_by_name: string
          updated_by_role: string
          vendor_notes: string
        }
        SetofOptions: {
          from: "*"
          to: "orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      dsx_user_check_password: {
        Args: { p_id: string; p_password: string; p_token: string }
        Returns: boolean
      }
      dsx_user_delete: {
        Args: { p_id: string; p_token: string }
        Returns: boolean
      }
      dsx_user_get: { Args: { p_id: string; p_token: string }; Returns: Json }
      dsx_user_list: { Args: { p_token: string }; Returns: Json }
      dsx_user_login: {
        Args: { p_email: string; p_password: string; p_token: string }
        Returns: Json
      }
      dsx_user_set_name: {
        Args: { p_id: string; p_name: string; p_token: string }
        Returns: boolean
      }
      dsx_user_set_password: {
        Args: { p_id: string; p_password: string; p_token: string }
        Returns: boolean
      }
      dsx_user_set_role: {
        Args: {
          p_actor_id: string
          p_id: string
          p_role: string
          p_token: string
        }
        Returns: Json
      }
      dsx_user_set_status: {
        Args: { p_id: string; p_status: string; p_token: string }
        Returns: boolean
      }
      dsx_user_signup: {
        Args: {
          p_email: string
          p_name: string
          p_password: string
          p_role: string
          p_token: string
        }
        Returns: string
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
