# A short visit through Willow

Use a fresh setup or stop the demo and run `npm run demo:reset` before starting it again. Reset clears local bookings, messages, sessions and sample closures, then restores the closures. It leaves the generated accounts in place.

1. Open [Services](http://127.0.0.1:4320/services), filter by **Restorative** and select **Crowns & protective restorations**. The form should show 90 minutes.
2. Keep Dr. Ivy Reed and the sample guest. Choose **Find openings**. Note the first available date and time in America/Chicago. The last opening finishes by 5 PM.
3. Confirm the visit and keep the private page open. Refresh and expand **Local email preview**. The displayed email stays in the local database.
4. In a second tab, open [Staff](http://127.0.0.1:4320/staff). Select the front desk and use the password in `.private/desk.password`. Filter by the date from step 2. Check the guest, dentist and time.
5. On the guest page, choose **Rebook**, find a later opening and confirm it. Save the replacement link. The original link has expired. Refresh the staff schedule for the selected date.
6. Cancel the visit and confirm the cancellation. The link expires. Return to booking and verify the released time appears again for Dr. Reed.

To see the collision state, choose the same opening in two tabs before submitting either form. Confirm both in turn. The second tab should show the nearest opening. Run `npm test` for the simultaneous HTTP and SQL cases.
