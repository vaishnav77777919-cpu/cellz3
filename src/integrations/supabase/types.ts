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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      customers: {
        Row: {
          address: string
          archived_at: string | null
          created_at: string
          id: string
          mobile: string
          name: string
          pincode: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string
          archived_at?: string | null
          created_at?: string
          id?: string
          mobile: string
          name: string
          pincode?: string
          updated_at?: string
        }
        Update: {
          address?: string
          archived_at?: string | null
          created_at?: string
          id?: string
          mobile?: string
          name?: string
          pincode?: string
          updated_at?: string
        }
        Relationships: []
      }
      inspection_photos: {
        Row: {
          content_type: string
          created_at: string
          id: string
          kind: string
          path: string
          pickup_id: string
          size_bytes: number
          vendor_id: string | null
          vendor_username: string
        }
        ComputedFields: never
        Insert: {
          content_type: string
          created_at?: string
          id?: string
          kind: string
          path: string
          pickup_id: string
          size_bytes: number
          vendor_id?: string | null
          vendor_username: string
        }
        Update: {
          content_type?: string
          created_at?: string
          id?: string
          kind?: string
          path?: string
          pickup_id?: string
          size_bytes?: number
          vendor_id?: string | null
          vendor_username?: string
        }
        Relationships: [
          {
            foreignKeyName: "inspection_photos_pickup_id_fkey"
            columns: ["pickup_id"]
            isOneToOne: false
            referencedRelation: "pickup_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inspection_photos_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      inspections: {
        Row: {
          assessment: NonNullable<Json>
          condition_notes: string
          id: string
          imei: string | null
          imei2: string | null
          pickup_id: string
          review_notes: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          submitted_at: string
          suggested_price: number | null
          vendor_id: string | null
          vendor_username: string
        }
        ComputedFields: never
        Insert: {
          assessment: NonNullable<Json>
          condition_notes?: string
          id?: string
          imei?: string | null
          imei2?: string | null
          pickup_id: string
          review_notes?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          submitted_at?: string
          suggested_price?: number | null
          vendor_id?: string | null
          vendor_username: string
        }
        Update: {
          assessment?: NonNullable<Json>
          condition_notes?: string
          id?: string
          imei?: string | null
          imei2?: string | null
          pickup_id?: string
          review_notes?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          submitted_at?: string
          suggested_price?: number | null
          vendor_id?: string | null
          vendor_username?: string
        }
        Relationships: [
          {
            foreignKeyName: "inspections_pickup_id_fkey"
            columns: ["pickup_id"]
            isOneToOne: true
            referencedRelation: "pickup_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inspections_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inspections_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      pickup_events: {
        Row: {
          actor_id: string | null
          actor_username: string
          created_at: string
          details: NonNullable<Json>
          event_type: string
          id: string
          pickup_id: string
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          actor_username: string
          created_at?: string
          details?: NonNullable<Json>
          event_type: string
          id?: string
          pickup_id: string
        }
        Update: {
          actor_id?: string | null
          actor_username?: string
          created_at?: string
          details?: NonNullable<Json>
          event_type?: string
          id?: string
          pickup_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pickup_events_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pickup_events_pickup_id_fkey"
            columns: ["pickup_id"]
            isOneToOne: false
            referencedRelation: "pickup_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      pickup_requests: {
        Row: {
          address: string
          assessment: Json | null
          assigned_at: string | null
          assigned_by: string | null
          assigned_vendor_id: string | null
          commission_amount: number | null
          completed_at: string | null
          completed_by: string | null
          completed_by_username: string | null
          condition: NonNullable<Json>
          created_at: string
          customer_id: string | null
          device: string
          device_id: string
          dispute_notes: string | null
          dispute_status: string
          estimated_price: number
          id: string
          inspection_status: string
          mobile: string
          name: string
          paid_at: string | null
          payment: string
          payment_reference: string | null
          payment_status: string
          pincode: string
          preferred_date: string
          preferred_slot: string
          purchase_price: number | null
          request_reference: string
          status: string
          storage: string
          submission_key: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address: string
          assessment?: Json | null
          assigned_at?: string | null
          assigned_by?: string | null
          assigned_vendor_id?: string | null
          commission_amount?: number | null
          completed_at?: string | null
          completed_by?: string | null
          completed_by_username?: string | null
          condition: NonNullable<Json>
          created_at?: string
          customer_id?: string | null
          device: string
          device_id: string
          dispute_notes?: string | null
          dispute_status?: string
          estimated_price: number
          id?: string
          inspection_status?: string
          mobile: string
          name: string
          paid_at?: string | null
          payment: string
          payment_reference?: string | null
          payment_status?: string
          pincode: string
          preferred_date: string
          preferred_slot: string
          purchase_price?: number | null
          request_reference: string
          status?: string
          storage: string
          submission_key: string
          updated_at?: string
        }
        Update: {
          address?: string
          assessment?: Json | null
          assigned_at?: string | null
          assigned_by?: string | null
          assigned_vendor_id?: string | null
          commission_amount?: number | null
          completed_at?: string | null
          completed_by?: string | null
          completed_by_username?: string | null
          condition?: NonNullable<Json>
          created_at?: string
          customer_id?: string | null
          device?: string
          device_id?: string
          dispute_notes?: string | null
          dispute_status?: string
          estimated_price?: number
          id?: string
          inspection_status?: string
          mobile?: string
          name?: string
          paid_at?: string | null
          payment?: string
          payment_reference?: string | null
          payment_status?: string
          pincode?: string
          preferred_date?: string
          preferred_slot?: string
          purchase_price?: number | null
          request_reference?: string
          status?: string
          storage?: string
          submission_key?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pickup_requests_assigned_by_fkey"
            columns: ["assigned_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pickup_requests_assigned_vendor_id_fkey"
            columns: ["assigned_vendor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pickup_requests_completed_by_fkey"
            columns: ["completed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pickup_requests_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          id: string
          username: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id: string
          username: string
        }
        Update: {
          created_at?: string
          id?: string
          username?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      vendor_accounts: {
        Row: {
          commission_rate: number
          created_at: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          commission_rate?: number
          created_at?: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          commission_rate?: number
          created_at?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vendor_accounts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "vendor"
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
    Enums: {
      app_role: ["admin", "vendor"],
    },
  },
} as const
