---
title: "Purus"
summary: "Full-stack booking and customer-management platform for a mobile detailing business."
coverImage: "/assets/projects.svg"
order: -5.75
highlights:
  - "Built with Next.js, React, TypeScript, and PostgreSQL, with Supabase authentication, role-based dashboards, automated email notifications, and calendar exports."
  - "Booking requests are idempotent. Staff approval and reservation updates run in a database transaction."
---

A customer can request detailing for several cars in one booking. Each vehicle has its own package and optional treatments. Staff review the requested time and can propose a new one for the customer to accept.

The public service catalog is a static Next.js export. A separate Node.js app handles booking writes and customer and staff dashboards. Supabase verifies the customer's identity, and PostgreSQL stores bookings, vehicles, and staff roles.

A repeated request carries the same identifier so a retry can reuse the booking. Staff approval runs in a database transaction. Email reminders and calendar updates are handled separately from the booking form.
