package test

import (
    "os"
    "testing"

    "github.com/gruntwork-io/terratest/modules/terraform"
)

func TestTerraformValidate(t *testing.T) {
    if os.Getenv("SKIP_TERRAFORM_TESTS") != "" {
        t.Skip("SKIP_TERRAFORM_TESTS set; skipping infrastructure validation")
    }

    if os.Getenv("TF_VAR_kube_host") == "" {
        t.Skip("TF_VAR_kube_host not provided; skipping Terraform validation")
    }

    options := &terraform.Options{
        TerraformDir: "..",
    }

    terraform.InitAndValidate(t, options)
}
