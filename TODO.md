# Song data TODO

## My Girl score review

Source: `C:/Users/union_bit/Pictures/Screenshots/my_girl.jpg` (page 13). Keep this score as the reference when checking `backend/src/services/songCatalog.js`.

### Confirmed from the requested corrections

- Opening melody: B4, A4, B4, G4, aligned with “I've got sun-shine”.
- “May” is D4 (the catalog now reflects this correction).

### Recheck or correct against the staff

- “When it's cold out-side”: catalog currently has B4, C5, D5, B4, B4. Reading the noteheads against the staff suggests G4, A4, B4, G4, G4. In particular, “cold” appears to be B4, not D5; this likely explains the note sounding too high.
- “I got the month of”: catalog currently has C5, B4, G4, B4, G4. The staff appears to read B4, A4, F4, A4, F4. Verify these pitches before changing them.
- “On a cloud-y day”: catalog currently has G4, A4, F4, E4, C4. The staff appears to read F4, G4, F4, E4, D4. Verify the first, second, and final notes against the original image.
- Check the remaining systems note-by-note; the present transcription was manually estimated and these visual readings still need confirmation.

The API copies catalog data into the database when the backend starts, so restart it after any confirmed catalog corrections.
