output "website_url" {
  value = "https://${aws_cloudfront_distribution.frontend.domain_name}"
}

output "api_url" {
  value = aws_apigatewayv2_api.backend.api_endpoint
}

output "frontend_bucket" {
  value = aws_s3_bucket.frontend.id
}

output "cloudfront_distribution_id" {
  value = aws_cloudfront_distribution.frontend.id
}

output "lambda_function_name" {
  value = aws_lambda_function.backend.function_name
}

output "dynamodb_tables" {
  value = {
    for key, table in aws_dynamodb_table.tables : key => table.name
  }
}
