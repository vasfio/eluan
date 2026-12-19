import React from "react"
import type { Meta, StoryObj } from "@storybook/react"
import {
  BarChart3,
  CreditCard,
  Home,
  LifeBuoy,
  Plus,
  Receipt,
  Settings,
  Users,
  Wallet,
} from "lucide-react"
import { Avatar, AvatarFallback } from "../components/avatar"
import { Badge } from "../components/badge"
import { Button } from "../components/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/card"
import { Grid } from "../components/grid"
import { Input } from "../components/input"
import { Label } from "../components/form-label"
import {
  NavigationDrawerContent,
  NavigationDrawerFooter,
  NavigationDrawerGroup,
  NavigationDrawerHeader,
  NavigationDrawerItem,
  NavigationDrawerLayout,
} from "../components/navigation-drawer"
import { Progress } from "../components/progress"
import { Row } from "../components/row"
import { SegmentedControl, SegmentedControlItem } from "../components/segmented-control"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/select"
import { Separator } from "../components/separator"
import { Stack } from "../components/stack"
import { Switch } from "../components/switch"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/table"
import { Typography } from "../components/typography"

// Whole screens built only from components and layout primitives, to check
// the look end to end: the paper ground, flat cards, raised and recessed
// controls and the one lit action, in every mode and density. Switch Mode and
// Spacing in the toolbar.
const meta: Meta = {
  title: "Examples/App screens",
  parameters: { layout: "fullscreen" },
}

export default meta
type Story = StoryObj

const frame: React.CSSProperties = { height: "100vh", minHeight: 640 }

function Shell({ current, children }: { current: "overview" | "settings"; children: React.ReactNode }) {
  return (
    <div style={frame}>
      <NavigationDrawerLayout
        sidebar={
          <>
            <NavigationDrawerHeader>
              <Typography size="base" weight="semibold">
                Northfield
              </Typography>
            </NavigationDrawerHeader>
            <NavigationDrawerContent>
              <NavigationDrawerGroup>
                <NavigationDrawerItem icon={<Home />} active={current === "overview"}>
                  Overview
                </NavigationDrawerItem>
                <NavigationDrawerItem icon={<Receipt />}>Transactions</NavigationDrawerItem>
                <NavigationDrawerItem icon={<Wallet />}>Accounts</NavigationDrawerItem>
                <NavigationDrawerItem icon={<BarChart3 />}>Reports</NavigationDrawerItem>
                <NavigationDrawerItem icon={<Users />}>Members</NavigationDrawerItem>
              </NavigationDrawerGroup>
            </NavigationDrawerContent>
            <NavigationDrawerFooter>
              <NavigationDrawerItem icon={<LifeBuoy />}>Support</NavigationDrawerItem>
              <NavigationDrawerItem icon={<Settings />} active={current === "settings"}>
                Settings
              </NavigationDrawerItem>
            </NavigationDrawerFooter>
          </>
        }
      >
        {children}
      </NavigationDrawerLayout>
    </div>
  )
}

const stats = [
  { label: "Balance", value: "$48,210.00", note: "+4.2% this month", tone: "positive" as const },
  { label: "Income", value: "$12,480.00", note: "3 sources", tone: "muted" as const },
  { label: "Spending", value: "$7,932.40", note: "68% of budget", tone: "muted" as const },
  { label: "Upcoming", value: "$1,204.00", note: "2 overdue", tone: "destructive" as const },
]

const rows = [
  { name: "Northwind Studio", category: "Income", status: "Cleared", variant: "positive" as const, amount: "+$4,200.00" },
  { name: "Harbour Rent", category: "Housing", status: "Scheduled", variant: "informative" as const, amount: "-$1,850.00" },
  { name: "Greenleaf Market", category: "Groceries", status: "Cleared", variant: "positive" as const, amount: "-$96.42" },
  { name: "Volt Energy", category: "Utilities", status: "Overdue", variant: "destructive" as const, amount: "-$142.10" },
  { name: "Atlas Rail", category: "Transport", status: "Pending", variant: "caution" as const, amount: "-$38.00" },
  { name: "Paper & Ink", category: "Office", status: "Review", variant: "secondary" as const, amount: "-$64.90" },
]

const budgets = [
  { label: "Housing", value: 92 },
  { label: "Groceries", value: 61 },
  { label: "Transport", value: 34 },
]

function Overview() {
  const [range, setRange] = React.useState("month")
  return (
    <Stack as="main" pad="3xl" gap="2xl">
      <Row justify="between" align="center" wrap gap="lg">
        <Stack gap="xs">
          <Typography variant="title" as="h1" size="xl">
            Overview
          </Typography>
          <Typography size="sm" tone="muted">
            Where the money went, and what is due next.
          </Typography>
        </Stack>
        <Row gap="sm" align="center">
          <SegmentedControl value={range} onValueChange={setRange}>
            <SegmentedControlItem value="week">Week</SegmentedControlItem>
            <SegmentedControlItem value="month">Month</SegmentedControlItem>
            <SegmentedControlItem value="year">Year</SegmentedControlItem>
          </SegmentedControl>
          <Button variant="secondary">Export</Button>
          <Button>
            <Plus />
            Add transaction
          </Button>
        </Row>
      </Row>

      <Grid cols={{ base: 1, m: 2, l: 4 }} gap="2xl">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardHeader>
              <CardDescription>{stat.label}</CardDescription>
              <CardTitle>{stat.value}</CardTitle>
            </CardHeader>
            <CardContent>
              <Typography variant="caption" tone={stat.tone}>
                {stat.note}
              </Typography>
            </CardContent>
          </Card>
        ))}
      </Grid>

      <Grid cols={{ base: 1, l: 3 }} gap="2xl">
        <div style={{ gridColumn: "span 2", minWidth: 0 }}>
          <Card>
            <CardHeader>
              <Row justify="between" align="center" gap="lg">
                <Typography variant="subheading" as="h2" size="base">
                  Recent transactions
                </Typography>
                <div style={{ width: 220 }}>
                  <Input type="search" placeholder="Search" aria-label="Search transactions" />
                </div>
              </Row>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Payee</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead align="right">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((row) => (
                    <TableRow key={row.name}>
                      <TableCell>
                        <Row gap="sm" align="center">
                          <Avatar>
                            <AvatarFallback>{row.name.slice(0, 1)}</AvatarFallback>
                          </Avatar>
                          {row.name}
                        </Row>
                      </TableCell>
                      <TableCell>{row.category}</TableCell>
                      <TableCell>
                        <Badge variant={row.variant}>{row.status}</Badge>
                      </TableCell>
                      <TableCell align="right">{row.amount}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <Typography variant="subheading" as="h2" size="base">
              Budgets
            </Typography>
            <CardDescription>Spent so far this month</CardDescription>
          </CardHeader>
          <CardContent>
            <Stack gap="lg">
              {budgets.map((budget) => (
                <Stack key={budget.label} gap="xs">
                  <Row justify="between">
                    <Typography size="sm">{budget.label}</Typography>
                    <Typography size="sm" tone="muted">
                      {budget.value}%
                    </Typography>
                  </Row>
                  <Progress value={budget.value} aria-label={`${budget.label} budget used`} />
                </Stack>
              ))}
              <Separator />
              <Row justify="between" align="center" gap="lg">
                <Label htmlFor="example-alerts">Alert me at 90%</Label>
                <Switch id="example-alerts" defaultChecked />
              </Row>
              <Button variant="tertiary">
                <CreditCard />
                Manage budgets
              </Button>
            </Stack>
          </CardContent>
        </Card>
      </Grid>
    </Stack>
  )
}

function SettingsScreen() {
  return (
    <div style={{ maxWidth: 760 }}>
    <Stack as="main" pad="3xl" gap="2xl">
      <Stack gap="xs">
        <Typography variant="title" as="h1" size="xl">
          Settings
        </Typography>
        <Typography size="sm" tone="muted">
          Your profile, notifications and how amounts are shown.
        </Typography>
      </Stack>

      <Card>
        <CardHeader>
          <Typography variant="subheading" as="h2" size="base">
            Profile
          </Typography>
          <CardDescription>Shown to other members of this workspace.</CardDescription>
        </CardHeader>
        <CardContent>
          <Stack gap="lg">
            <Grid cols={{ base: 1, m: 2 }} gap="lg">
              <Stack gap="sm">
                <Label htmlFor="example-name">Name</Label>
                <Input id="example-name" defaultValue="Ada Okafor" />
              </Stack>
              <Stack gap="sm">
                <Label htmlFor="example-email">Email</Label>
                <Input id="example-email" type="email" defaultValue="ada@northfield.example" />
              </Stack>
            </Grid>
            <Stack gap="sm">
              <Label htmlFor="example-currency">Currency</Label>
              <Select defaultValue="usd">
                <SelectTrigger id="example-currency">
                  <SelectValue placeholder="Choose a currency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="usd">US dollar (USD)</SelectItem>
                  <SelectItem value="eur">Euro (EUR)</SelectItem>
                  <SelectItem value="gbp">Pound sterling (GBP)</SelectItem>
                </SelectContent>
              </Select>
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <Typography variant="subheading" as="h2" size="base">
            Notifications
          </Typography>
        </CardHeader>
        <CardContent>
          <Stack gap="lg">
            <Row justify="between" align="center" gap="lg">
              <Stack gap="xs">
                <Label htmlFor="example-weekly">Weekly summary</Label>
                <Typography variant="caption" tone="muted">
                  Every Monday morning.
                </Typography>
              </Stack>
              <Switch id="example-weekly" defaultChecked />
            </Row>
            <Separator />
            <Row justify="between" align="center" gap="lg">
              <Stack gap="xs">
                <Label htmlFor="example-overdue">Overdue bills</Label>
                <Typography variant="caption" tone="muted">
                  As soon as a bill passes its due date.
                </Typography>
              </Stack>
              <Switch id="example-overdue" />
            </Row>
          </Stack>
        </CardContent>
      </Card>

      <Row justify="end" gap="sm">
        <Button variant="ghost">Cancel</Button>
        <Button>Save changes</Button>
      </Row>
    </Stack>
    </div>
  )
}

export const Dashboard: Story = {
  render: () => (
    <Shell current="overview">
      <Overview />
    </Shell>
  ),
}

export const SettingsPage: Story = {
  name: "Settings",
  render: () => (
    <Shell current="settings">
      <SettingsScreen />
    </Shell>
  ),
}
