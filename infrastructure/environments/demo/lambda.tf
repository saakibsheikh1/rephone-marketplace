resource "aws_cloudwatch_log_group" "backend" {
  name              = "/aws/lambda/rephone-backend"
  retention_in_days = 7
}

resource "aws_lambda_function" "backend" {
  function_name    = "rephone-backend"
  role             = aws_iam_role.lambda.arn
  runtime          = "nodejs22.x"
  handler          = "src/handler.handler"
  filename         = var.lambda_zip
  source_code_hash = filebase64sha256(var.lambda_zip)

  memory_size = 256
  timeout     = 30

  environment {
    variables = {
      NODE_ENV       = "production"
      PRODUCTS_TABLE = aws_dynamodb_table.tables["products"].name
      ORDERS_TABLE   = aws_dynamodb_table.tables["orders"].name
      USERS_TABLE    = aws_dynamodb_table.tables["users"].name
      JWT_SECRET     = var.jwt_secret
    }
  }

  depends_on = [
    aws_cloudwatch_log_group.backend,
    aws_iam_role_policy.database,
    aws_iam_role_policy_attachment.logs
  ]
}
