import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Grid,
  Row,
  Separator,
  Stack,
  Typography,
} from "@eluan/core";
import { hero } from "./content";

export function Hero() {
  return (
    <Grid
      as="section"
      cols={{ base: 1, l: "minmax(0, 3fr) minmax(0, 2fr)" }}
      gap="3xl"
      padY="3xl"
      align="center"
      aria-labelledby="hero-heading"
    >
      <Stack gap="2xl">
        <Stack gap="md">
          <Typography variant="display" id="hero-heading">
            {hero.title}
          </Typography>
          <Typography variant="lead">{hero.lead}</Typography>
        </Stack>
        <Row gap="sm" wrap>
          <Button asChild variant="outline" size="lg">
            <a href={hero.secondaryAction.href}>{hero.secondaryAction.label}</a>
          </Button>
          <Button asChild size="lg">
            <a href={hero.primaryAction.href}>{hero.primaryAction.label}</a>
          </Button>
        </Row>
      </Stack>

      <InvoicePreview />
    </Grid>
  );
}

// eluan: composed, no component for a product illustration.
// A sample invoice built from Card parts stands in for a screenshot; it is exposed as one image.
function InvoicePreview() {
  const { preview } = hero;

  return (
    <Card role="img" aria-label={preview.label}>
      <CardHeader>
        <Row justify="between" gap="sm">
          <CardTitle>{preview.title}</CardTitle>
          <Badge variant="positive">{preview.status}</Badge>
        </Row>
        <CardDescription>{preview.client}</CardDescription>
      </CardHeader>
      <CardContent>
        <Stack gap="md">
          {preview.lines.map((line) => (
            <Row key={line.label} justify="between" gap="lg">
              <Typography>{line.label}</Typography>
              <Typography tabular>{line.amount}</Typography>
            </Row>
          ))}
          <Separator />
          <Row justify="between" gap="lg">
            <Typography weight="medium">{preview.totalLabel}</Typography>
            <Typography weight="medium" tabular>
              {preview.total}
            </Typography>
          </Row>
        </Stack>
      </CardContent>
    </Card>
  );
}
