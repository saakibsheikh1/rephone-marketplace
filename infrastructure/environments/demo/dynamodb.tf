resource "aws_dynamodb_table" "tables" {
  for_each = {
    products = "id"
    orders   = "orderId"
    users    = "email"
  }

  name         = "rephone-${each.key}"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = each.value

  attribute {
    name = each.value
    type = "S"
  }

  server_side_encryption {
    enabled = true
  }
}
