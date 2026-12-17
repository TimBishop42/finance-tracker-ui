import React, { useState } from "react";
import { Box, Button, Paper, Typography, Chip } from "@mui/material";
import { HelpOutline as HelpIcon } from "@mui/icons-material";
import BrandLogo from "./BrandLogo";
import { fmt2 } from "../../utils/format";

/**
 * "Looks cancelled — confirm?" review list. The server marks a commitment `lapsed`
 * when it has missed ~2 billing periods (or was never matched to a payment). Lapsed
 * items are already excluded from totals; this lets the user settle each one:
 * cancel it, or confirm it's still active (which restarts the lapse clock).
 * A new matching payment also reactivates it automatically.
 */
export default function LapsedReview({ items, onSetStatus, noun = "subscription" }) {
  const [busy, setBusy] = useState(null);
  if (!items || items.length === 0) return null;

  const act = (item, status) => {
    setBusy(item.subscriptionId);
    Promise.resolve(onSetStatus(item, status)).finally(() => setBusy(null));
  };

  return (
    <Paper
      variant="outlined"
      sx={{ p: 2, mb: 3, borderColor: "warning.main", bgcolor: "action.hover" }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
        <HelpIcon color="warning" fontSize="small" />
        <Typography variant="subtitle2">
          Looks cancelled — confirm? ({items.length})
        </Typography>
      </Box>
      <Typography variant="caption" color="text.secondary" display="block" mb={1.5}>
        No payment seen for a couple of billing periods, so these are left out of
        your totals. Cancel the ones you&apos;ve stopped, or keep any that are still
        running (e.g. paid another way).
      </Typography>
      {items.map((item) => (
        <Box
          key={item.subscriptionId}
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.5,
            py: 0.75,
            borderTop: 1,
            borderColor: "divider",
            flexWrap: "wrap",
          }}
        >
          <BrandLogo sub={item} size={28} />
          <Box sx={{ flexGrow: 1, minWidth: 160 }}>
            <Typography variant="body2" fontWeight={600}>
              {item.name}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {fmt2(item.expectedAmount)} / {item.billingCycle || "monthly"} ·{" "}
              {item.lastPaidDate ? `last paid ${item.lastPaidDate}` : "never matched to a payment"}
            </Typography>
          </Box>
          {item.kind && item.kind !== noun && (
            <Chip size="small" variant="outlined" label={item.kind} />
          )}
          <Button
            size="small"
            color="error"
            variant="outlined"
            disabled={busy === item.subscriptionId}
            onClick={() => act(item, "cancelled")}
          >
            Mark cancelled
          </Button>
          <Button
            size="small"
            variant="text"
            disabled={busy === item.subscriptionId}
            onClick={() => act(item, "active")}
          >
            Still active
          </Button>
        </Box>
      ))}
    </Paper>
  );
}
