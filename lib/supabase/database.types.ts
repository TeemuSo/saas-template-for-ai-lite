// Generated from the database schema. Regenerate with: pnpm db:types

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: number
          supabase_user_id: string
          has_access: boolean
          stripe_customer_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: number
          supabase_user_id: string
          has_access?: boolean
          stripe_customer_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: number
          supabase_user_id?: string
          has_access?: boolean
          stripe_customer_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      purchases: {
        Row: {
          id: number
          user_id: number
          stripe_payment_intent_id: string | null
          stripe_session_id: string | null
          amount: number
          currency: string
          status: string
          product_name: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: number
          user_id: number
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string | null
          amount: number
          currency?: string
          status?: string
          product_name?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: number
          user_id?: number
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string | null
          amount?: number
          currency?: string
          status?: string
          product_name?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "purchases_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      create_user_profile: {
        Args: Record<PropertyKey, never>
        Returns: undefined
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
