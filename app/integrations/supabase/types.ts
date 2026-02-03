export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      early_warning_submissions: {
        Row: {
          created_at: string
          email: string
          id: string
          name: string | null
          reflection: string | null
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          name?: string | null
          reflection?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          name?: string | null
          reflection?: string | null
        }
        Relationships: []
      }
      keynote_survey_responses: {
        Row: {
          company: string | null
          coupling_response: string | null
          created_at: string
          diversity_response: string | null
          experiments_response: string | null
          id: string
          innovation_response: string | null
          job_title: string | null
          learning_response: string | null
          name: string | null
          simplicity_response: string | null
          stewardship_response: string | null
        }
        Insert: {
          company?: string | null
          coupling_response?: string | null
          created_at?: string
          diversity_response?: string | null
          experiments_response?: string | null
          id?: string
          innovation_response?: string | null
          job_title?: string | null
          learning_response?: string | null
          name?: string | null
          simplicity_response?: string | null
          stewardship_response?: string | null
        }
        Update: {
          company?: string | null
          coupling_response?: string | null
          created_at?: string
          diversity_response?: string | null
          experiments_response?: string | null
          id?: string
          innovation_response?: string | null
          job_title?: string | null
          learning_response?: string | null
          name?: string | null
          simplicity_response?: string | null
          stewardship_response?: string | null
        }
        Relationships: []
      }
      seeing_around_corners_responses: {
        Row: {
          agility_response: string | null
          company: string | null
          created_at: string
          denial_response: string | null
          economic_response: string | null
          economic_signal_index: number | null
          economic_signal_text: string | null
          edges_response: string | null
          email: string | null
          experiments_response: string | null
          exposure_response: string | null
          future_response: string | null
          get_my_report: boolean
          id: string
          incentives_response: string | null
          job_title: string | null
          name: string | null
          perspective_response: string | null
          political_response: string | null
          political_signal_index: number | null
          political_signal_text: string | null
          social_response: string | null
          social_signal_index: number | null
          social_signal_text: string | null
          technological_response: string | null
          technological_signal_index: number | null
          technological_signal_text: string | null
        }
        Insert: {
          agility_response?: string | null
          company?: string | null
          created_at?: string
          denial_response?: string | null
          economic_response?: string | null
          economic_signal_index?: number | null
          economic_signal_text?: string | null
          edges_response?: string | null
          email?: string | null
          experiments_response?: string | null
          exposure_response?: string | null
          future_response?: string | null
          get_my_report?: boolean
          id?: string
          incentives_response?: string | null
          job_title?: string | null
          name?: string | null
          perspective_response?: string | null
          political_response?: string | null
          political_signal_index?: number | null
          political_signal_text?: string | null
          social_response?: string | null
          social_signal_index?: number | null
          social_signal_text?: string | null
          technological_response?: string | null
          technological_signal_index?: number | null
          technological_signal_text?: string | null
        }
        Update: {
          agility_response?: string | null
          company?: string | null
          created_at?: string
          denial_response?: string | null
          economic_response?: string | null
          economic_signal_index?: number | null
          economic_signal_text?: string | null
          edges_response?: string | null
          email?: string | null
          experiments_response?: string | null
          exposure_response?: string | null
          future_response?: string | null
          get_my_report?: boolean
          id?: string
          incentives_response?: string | null
          job_title?: string | null
          name?: string | null
          perspective_response?: string | null
          political_response?: string | null
          political_signal_index?: number | null
          political_signal_text?: string | null
          social_response?: string | null
          social_signal_index?: number | null
          social_signal_text?: string | null
          technological_response?: string | null
          technological_signal_index?: number | null
          technological_signal_text?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DefaultSchema = Database[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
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
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof Database },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof Database },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
  ? Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
