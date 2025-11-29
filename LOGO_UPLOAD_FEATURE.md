# Logo Upload Feature Implementation

## Overview
Added comprehensive logo upload functionality to Step 3 of the QR code creation flow, allowing users to either upload a logo file directly or provide a URL.

## Features Implemented

### 1. **File Upload**
- **Upload Button**: Styled button with Upload icon for better UX
- **File Type Validation**: Only accepts image files (PNG, JPG, SVG, etc.)
- **File Size Validation**: Maximum 2MB file size limit
- **Data URL Conversion**: Converts uploaded files to base64 data URLs for embedding

### 2. **URL Input**
- **Alternative Option**: Users can paste an image URL instead of uploading
- **Clear Separation**: "OR" divider between upload and URL options
- **Smart Input**: URL input only shows when a file hasn't been uploaded

### 3. **Logo Preview**
- **Visual Feedback**: 64x64px preview of the uploaded/provided logo
- **Error Handling**: Shows error message if logo fails to load
- **Remove Option**: "Remove Logo" button to clear the current logo

### 4. **User Experience**
- **Upload Indicator**: Shows "✓ Image uploaded" when file is selected
- **Instant Preview**: Logo appears in preview immediately after upload
- **Error Messages**: Clear feedback for file type/size issues

## Technical Implementation

### File Upload Handler
```typescript
const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0];
  if (file) {
    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file (PNG, JPG, or SVG)');
      return;
    }
    
    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      setError('Logo file size must be less than 2MB');
      return;
    }

    // Convert to data URL for QR code embedding
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setLogoUrl(dataUrl);
      setError(null);
    };
    reader.readAsDataURL(file);
  }
};
```

### UI Components

#### Upload Button
- Custom styled label acting as button
- Hidden file input for clean UI
- Upload icon from Lucide React
- Accessible with proper labels

#### Logo Preview
- Displays when logoUrl has a value
- 64x64px container with border
- Object-fit contain for aspect ratio preservation
- Error handling for failed image loads

#### Divider
- Clean "OR" separator between options
- Centered text with horizontal lines
- Improves visual hierarchy

## File Format Support

### Accepted Formats
- **PNG** - Best for logos with transparency
- **JPG/JPEG** - Good for photographic logos
- **SVG** - Vector graphics (converted to data URL)
- **WebP** - Modern format with good compression
- **GIF** - Animated or static

### Validation Rules
1. **File Type**: Must be an image MIME type
2. **File Size**: Maximum 2MB to prevent performance issues
3. **Loading**: Validates image can be loaded before displaying

## Benefits

✅ **User Friendly**: Two easy options for adding logos
✅ **No Server Required**: Files converted to data URLs (client-side)
✅ **Instant Preview**: See logo before creating QR code
✅ **Error Handling**: Clear feedback on validation issues
✅ **Flexible**: Supports both local files and remote URLs
✅ **Professional**: Clean, modern UI matching the design system

## Usage Flow

1. **Expand Logo Section**: Click "Add Logo" in Step 3
2. **Choose Method**:
   - **Option A**: Click "Choose File" and select an image from device
   - **Option B**: Paste an image URL in the "Logo URL" field
3. **Preview**: Logo appears in preview box
4. **Adjust**: Can remove and re-upload different logo
5. **Create**: Logo is embedded in center of QR code when created

## Integration

- Works seamlessly with existing QR code preview
- Compatible with all dot patterns and corner styles
- Logo size automatically adjusted (40% of QR code size)
- Background dots hidden behind logo for clarity
- High error correction level (H) ensures scanability

## Future Enhancements (Optional)

- Drag & drop file upload
- Image cropping/editing
- Logo size adjustment slider
- Logo position customization
- Multiple logo presets
- Logo library/gallery
