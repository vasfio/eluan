import { Grid, Icon, Stack, Typography } from "@eluan/core";
import { features } from "./content";

export function Features() {
  return (
    <Stack as="section" gap="md" id="features" aria-labelledby="features-heading">
      <Typography variant="heading" as="h2" id="features-heading">
        {features.heading}
      </Typography>
      <Grid cols={{ base: 1, l: 3 }} gap="2xl">
        {features.items.map(({ icon: FeatureIcon, title, body }) => (
          <Stack key={title} gap="sm" align="start">
            <Icon size="md">
              <FeatureIcon />
            </Icon>
            <Typography variant="subheading" as="h3">
              {title}
            </Typography>
            <Typography>{body}</Typography>
          </Stack>
        ))}
      </Grid>
    </Stack>
  );
}
