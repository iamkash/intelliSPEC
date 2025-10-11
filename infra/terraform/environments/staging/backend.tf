terraform {
  backend "s3" {
    bucket         = "intellispec-terraform-staging"
    key            = "platform/terraform.tfstate"
    region         = "us-west-2"
    dynamodb_table = "intellispec-terraform-locks"
    encrypt        = true
  }
}
