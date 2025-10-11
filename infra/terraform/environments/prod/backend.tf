terraform {
  backend "s3" {
    bucket         = "intellispec-terraform-prod"
    key            = "platform/terraform.tfstate"
    region         = "us-west-2"
    dynamodb_table = "intellispec-terraform-locks"
    encrypt        = true
  }
}
