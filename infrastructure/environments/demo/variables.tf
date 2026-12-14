variable "jwt_secret" {
  description = "Backend JWT signing secret"
  type        = string
  sensitive   = true

  validation {
    condition     = length(var.jwt_secret) >= 32
    error_message = "JWT secret must contain at least 32 characters."
  }
}

variable "lambda_zip" {
  description = "Path to packaged backend"
  type        = string
  default     = "../../../build/backend.zip"
}
