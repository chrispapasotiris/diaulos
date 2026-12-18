# Άνοιγμα σε ανώνυμη καρτέλα

## Από το τερματικό:
\`\`\`bash
./scripts/open-private.sh
\`\`\`

## Desktop shortcut (Linux):
\`\`\`bash
cat > ~/Desktop/diaulos-private.desktop <<'EOF'
[Desktop Entry]
Name=Δίαυλος (Ανώνυμο)
Exec=/home/god/projects/diaulos/scripts/open-private.sh
Icon=dialog-password
Type=Application
Terminal=false
EOF
chmod +x ~/Desktop/diaulos-private.desktop
\`\`\`

## Firefox bookmarklet:
1. Δεξί κλικ στη γραμμή σελιδοδεικτών → "Προσθήκη σελιδοδείκτη"
2. Όνομα: Δίαυλος Ανώνυμος
3. Τοποθεσία: `javascript:void(window.open('file:///home/god/projects/diaulos/ui/index.html','_blank','private=yes'))`

**Σημείωση:** Τα σύγχρονα browsers δεν επιτρέπουν αυτόματο άνοιγμα σε ανώνυμη καρτέλα από JavaScript για λόγους ασφαλείας.
