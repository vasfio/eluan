import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Grid,
  Row,
  Stack,
  Typography,
} from "@eluan/core";
import { pricing } from "./content";

export function PricingTeaser() {
  return (
    <Stack as="section" gap="md" id="pricing" aria-labelledby="pricing-heading">
      <Row justify="between" align="baseline" gap="lg" wrap>
        <Typography variant="heading" as="h2" id="pricing-heading">
          {pricing.heading}
        </Typography>
        <Button asChild variant="link">
          <a href={pricing.allPlans.href}>{pricing.allPlans.label}</a>
        </Button>
      </Row>

      <Grid cols={{ base: 1, l: 3 }} gap="lg">
        {pricing.plans.map((plan) => (
          <Card
            key={plan.name}
            role="article"
            aria-label={`${plan.name} plan`}
            elevation={plan.recommended ? "md" : "sm"}
          >
            <CardHeader>
              <Row justify="between" gap="sm">
                <CardTitle role="heading" aria-level={3}>
                  {plan.name}
                </CardTitle>
                {plan.recommended && <Badge variant="informative">{pricing.recommendedLabel}</Badge>}
              </Row>
              <CardDescription>{plan.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <Row align="baseline" gap="xs">
                <Typography variant="heading" as="p" tabular>
                  {plan.price}
                </Typography>
                <Typography as="span" tone="muted">
                  {plan.period}
                </Typography>
              </Row>
            </CardContent>
            <CardFooter>
              <Button asChild variant={plan.recommended ? "default" : "outline"} fullWidth>
                <a href={plan.href}>Choose {plan.name}</a>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </Grid>
    </Stack>
  );
}
