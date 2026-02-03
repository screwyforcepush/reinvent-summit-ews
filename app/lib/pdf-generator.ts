import { PDFDocument, StandardFonts, rgb, PDFFont, PageSizes } from 'pdf-lib';
import fs from 'fs';
import path from 'path';
import markdownIt from 'markdown-it';

// Logo as base64 string for reliability in serverless environments
const LOGO_BASE64: string = 'data:image/png;base64,INSERT_BASE64_ENCODED_LOGO_HERE'; // Replace with actual base64

/**
 * Strip ZERO-WIDTH chars (ZWSP, ZWNJ, ZWJ, BOM) to prevent WinAnsi encoding errors
 */
function removeZeroWidth(s: string): string {
  return s.replace(/[\u200B-\u200D\uFEFF]/g, '');
}

/**
 * Sanitizes text for WinAnsi encoding used by StandardFonts
 */
function sanitiseForWinAnsi(text: string, font: PDFFont): string {
  // Clean zero-width characters first with the quick method
  text = removeZeroWidth(text);
  
  // For more thorough sanitization, we could use font's character set
  // const allowed = new Set(font.getCharacterSet());
  // return [...text].filter(ch => allowed.has(ch.codePointAt(0)!)).join('');
  
  return text;
}

/**
 * Generates a PDF report from a markdown narrative string with form-feed page breaks.
 * Final version with better form-feed handling and no artifacts.
 * 
 * @param reportNarrative The narrative content for the report in markdown format with \f page breaks.
 * @returns A Promise resolving to the PDF content as a Uint8Array.
 */
export async function generateReport(reportNarrative: string): Promise<Uint8Array> {
  try {
    // Add debugging info
    console.log(`[pdf-generator] Report length: ${reportNarrative.length} chars`);
    console.log(`[pdf-generator] Form-feed characters found: ${(reportNarrative.match(/\f/g) || []).length}`);
    
    // Sanitize report narrative to remove zero-width characters upfront
    reportNarrative = removeZeroWidth(reportNarrative);
    console.log(`[pdf-generator] Sanitized report narrative to remove zero-width characters`);
    
    // Initialize markdown parser
    const md = new markdownIt({
      html: false,
      breaks: true,
      linkify: true,
      typographer: true
    });

    // Create a new PDFDocument with letter size
    const pdfDoc = await PDFDocument.create();
    
    // Embed the fonts
    const regularFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    const italicFont = await pdfDoc.embedFont(StandardFonts.HelveticaOblique);
    
    // Try to load logo
    let logoImage;
    try {
      if (LOGO_BASE64.startsWith('data:image/png;base64,') && 
          LOGO_BASE64 !== 'data:image/png;base64,INSERT_BASE64_ENCODED_LOGO_HERE') {
        const base64Data = LOGO_BASE64.replace(/^data:image\/png;base64,/, '');
        const logoImageBytes = Buffer.from(base64Data, 'base64');
        logoImage = await pdfDoc.embedPng(logoImageBytes);
      } else {
        // Fallback to file system
        const possiblePaths = [
          path.resolve(process.cwd(), 'public/images/valize-logo.png'),
          // Other paths as needed
        ];
        
        for (const logoPath of possiblePaths) {
          try {
            if (fs.existsSync(logoPath)) {
              const logoImageBytes = fs.readFileSync(logoPath);
              logoImage = await pdfDoc.embedPng(logoImageBytes);
              console.log(`[pdf-generator] Loaded logo from: ${logoPath}`);
              break;
            }
          } catch (e) {
            console.warn(`[pdf-generator] Could not load logo from: ${logoPath}`, e);
          }
        }
      }
    } catch (logoError) {
      console.warn("[pdf-generator] Error loading logo, continuing without it:", logoError);
    }
    
    // Define common measurements for page layout
    const margin = 50;
    const TOP_MARGIN = 120; // Increased top margin for logo (was 100)
    const textFontSize = 10;
    const headingSize = 14;
    const subheadingSize = 12;
    const h1Size = 18; // Increased size for main headings
    const bulletIndent = 15;
    const lineSpacing = 1.2; // Line spacing multiplier
    
    // Split content by form-feed characters (\f) and clean up
    // Make sure to handle both literal form-feed characters and the escaped string "\f"
    // First, normalize any escaped "\f" to actual form-feed characters
    const normalizedContent = reportNarrative.replace(/\\f/g, '\f');
    
    // Then split by form-feed and clean each page
    const pageContents = normalizedContent
      .split('\f')
      .map(content => {
        // Remove any remaining form-feed characters or their string representations
        return content.replace(/\\f/g, '').replace(/\f/g, '').trim();
      });
    
    console.log(`[pdf-generator] Split into ${pageContents.length} pages`);
    
    // Track content that overflows from one page to the next
    let overflowContent = '';
    
    // Force creation of at least as many pages as we have content sections
    for (let pageIndex = 0; pageIndex < Math.max(pageContents.length, 1); pageIndex++) {
      console.log(`[pdf-generator] Processing page ${pageIndex + 1}`);
      
      let pageContent = pageIndex < pageContents.length ? pageContents[pageIndex] : '';
      
      // Clean up any lingering form-feed artifacts again (redundant but ensures clean content)
      pageContent = pageContent.replace(/\\f/g, '').replace(/\f/g, '');
      
      // Add overflow content from previous page
      if (overflowContent) {
        console.log(`[pdf-generator] Adding overflow content (${overflowContent.length} chars) to page ${pageIndex + 1}`);
        pageContent = overflowContent + '\n\n' + pageContent;
        overflowContent = '';
      }
      
      // Add a new page
      const page = pdfDoc.addPage(PageSizes.Letter);
      const { width, height } = page.getSize();
      const usableWidth = width - 2 * margin;
      
      console.log(`[pdf-generator] Added page ${pageIndex + 1}, size: ${width}x${height}`);
      
      // Draw Logo in top right corner (if loaded successfully)
      if (logoImage) {
        const logoWidth = 80;
        const logoHeight = logoWidth * (logoImage.height / logoImage.width);
        page.drawImage(logoImage, {
          x: width - margin - logoWidth,
          y: height - margin - logoHeight / 2, // Position logo higher
          width: logoWidth,
          height: logoHeight,
        });
      }

      // Initialize drawing position with increased top margin
      let currentY = height - TOP_MARGIN;
      
      // Pre-process the content to identify paragraphs and structure
      const paragraphs = preprocessContent(pageContent);
      console.log(`[pdf-generator] Page ${pageIndex + 1} has ${paragraphs.length} content elements`);
      
      // Render each paragraph
      for (let i = 0; i < paragraphs.length; i++) {
        const paragraph = paragraphs[i];
        
        // Double-check for any form-feed artifacts in the content
        if (paragraph.content.includes('\\f') || paragraph.content.includes('\f')) {
          paragraph.content = paragraph.content.replace(/\\f/g, '').replace(/\f/g, '');
        }
        
        // Check remaining space on page
        const minY = margin + 20; // Leave some margin at bottom
        if (currentY < minY) {
          // Not enough space, move remaining content to overflow
          console.log(`[pdf-generator] Page ${pageIndex + 1} reached bottom at element ${i}/${paragraphs.length}`);
          
          // Collect all remaining paragraphs
          const remainingParagraphs = paragraphs.slice(i);
          overflowContent = remainingParagraphsToMarkdown(remainingParagraphs);
          
          console.log(`[pdf-generator] Generated ${overflowContent.length} chars of overflow content`);
          
          // If this is the last specified page but we have overflow, add a new page
          if (pageIndex === pageContents.length - 1 && overflowContent) {
            pageContents.push(''); // Add empty page for overflow
            console.log(`[pdf-generator] Added empty page for overflow content`);
          }
          break;
        }
        
        if (paragraph.type === 'heading1') {
          // Large heading (H1)
          const lines = wrapText(paragraph.content, boldFont, h1Size, usableWidth);
          
          // Add some space before headings (except the first one)
          if (currentY < height - TOP_MARGIN) {
            currentY -= h1Size * 0.8;
          }
          
          for (const line of lines) {
            // Check if we need to overflow to next page
            if (currentY < minY) {
              const remainingParagraphs = paragraphs.slice(i);
              overflowContent = remainingParagraphsToMarkdown(remainingParagraphs);
              break;
            }
            
            page.drawText(removeZeroWidth(line), {
              x: margin,
              y: currentY,
              font: boldFont,
              size: h1Size,
              color: rgb(0, 0, 0),
            });
            
            currentY -= h1Size * lineSpacing;
          }
          
          // Add space after heading
          currentY -= h1Size * 0.5;
        } 
        else if (paragraph.type === 'heading2') {
          // Medium heading (H2)
          const lines = wrapText(paragraph.content, boldFont, headingSize, usableWidth);
          
          // Add some space before subheadings
          currentY -= headingSize * 0.5;
          
          for (const line of lines) {
            // Check if we need to overflow to next page
            if (currentY < minY) {
              const remainingParagraphs = paragraphs.slice(i);
              overflowContent = remainingParagraphsToMarkdown(remainingParagraphs);
              break;
            }
            
            page.drawText(removeZeroWidth(line), {
              x: margin,
              y: currentY,
              font: boldFont,
              size: headingSize,
              color: rgb(0, 0, 0),
            });
            
            currentY -= headingSize * lineSpacing;
          }
          
          // Add space after subheading
          currentY -= headingSize * 0.3;
        }
        else if (paragraph.type === 'heading3') {
          // Small heading (H3)
          const lines = wrapText(paragraph.content, boldFont, subheadingSize, usableWidth);
          
          // Add some space before subheadings
          currentY -= subheadingSize * 0.3;
          
          for (const line of lines) {
            // Check if we need to overflow to next page
            if (currentY < minY) {
              const remainingParagraphs = paragraphs.slice(i);
              overflowContent = remainingParagraphsToMarkdown(remainingParagraphs);
              break;
            }
            
            page.drawText(removeZeroWidth(line), {
              x: margin,
              y: currentY,
              font: boldFont,
              size: subheadingSize,
              color: rgb(0, 0, 0),
            });
            
            currentY -= subheadingSize * lineSpacing;
          }
          
          // Add space after subheading
          currentY -= subheadingSize * 0.2;
        }
        else if (paragraph.type === 'bullet') {
          // Bullet list item
          const textContent = paragraph.content.substring(2); // Remove '* ' prefix
          const lines = wrapText(textContent, regularFont, textFontSize, usableWidth - bulletIndent);
          
          // Draw bullet point
          if (currentY >= minY) {
            page.drawText(removeZeroWidth('•'), {
              x: margin,
              y: currentY,
              font: regularFont,
              size: textFontSize,
              color: rgb(0, 0, 0),
            });
          }
          
          // Draw text with indent
          for (let j = 0; j < lines.length; j++) {
            // Check if we need to overflow to next page
            if (currentY < minY) {
              const remainingLines = lines.slice(j);
              const remainingContent = '* ' + remainingLines.join(' ');
              overflowContent = remainingContent;
              
              if (i < paragraphs.length - 1) {
                // Add remaining paragraphs
                overflowContent += '\n\n' + remainingParagraphsToMarkdown(paragraphs.slice(i + 1));
              }
              break;
            }
            
            page.drawText(removeZeroWidth(lines[j]), {
              x: margin + bulletIndent,
              y: currentY,
              font: regularFont,
              size: textFontSize,
              color: rgb(0, 0, 0),
            });
            
            currentY -= textFontSize * lineSpacing;
          }
          
          // Add a bit of space after bullet points
          currentY -= textFontSize * 0.3;
        }
        else if (paragraph.type === 'numbered') {
          // Numbered list item
          const match = paragraph.content.match(/^(\d+)\.\s+(.*)$/);
          if (match) {
            const number = match[1];
            const textContent = match[2];
            
            // Draw the number
            if (currentY >= minY) {
              page.drawText(removeZeroWidth(`${number}.`), {
                x: margin,
                y: currentY,
                font: regularFont,
                size: textFontSize,
                color: rgb(0, 0, 0),
              });
            }
            
            // Wrap and draw the text content
            const lines = wrapText(textContent, regularFont, textFontSize, usableWidth - bulletIndent);
            
            for (let j = 0; j < lines.length; j++) {
              // Check if we need to overflow to next page
              if (currentY < minY) {
                const remainingLines = lines.slice(j);
                const remainingContent = number + '. ' + remainingLines.join(' ');
                overflowContent = remainingContent;
                
                if (i < paragraphs.length - 1) {
                  // Add remaining paragraphs
                  overflowContent += '\n\n' + remainingParagraphsToMarkdown(paragraphs.slice(i + 1));
                }
                break;
              }
              
              page.drawText(removeZeroWidth(lines[j]), {
                x: margin + bulletIndent,
                y: currentY,
                font: regularFont,
                size: textFontSize,
                color: rgb(0, 0, 0),
              });
              
              currentY -= textFontSize * lineSpacing;
            }
            
            // Add a bit of space after numbered points
            currentY -= textFontSize * 0.3;
          }
        }
        else if (paragraph.type === 'text') {
          // Process the paragraph for inline formatting (bold, italic)
          const formattedSegments = processInlineMarkup(paragraph.content);
          
          for (const segment of formattedSegments) {
            const font = segment.format === 'bold' ? boldFont :
                         segment.format === 'italic' ? italicFont : regularFont;
            
            // Clean any form-feed artifacts
            const cleanText = segment.text.replace(/\\f/g, '').replace(/\f/g, '');
            
            // Wrap text to fit width
            const lines = wrapText(cleanText, font, textFontSize, usableWidth);
            
            for (let j = 0; j < lines.length; j++) {
              // Check if we need to overflow to next page
              if (currentY < minY) {
                const remainingLines = lines.slice(j);
                const remainingContent = remainingLines.join(' ');
                overflowContent = remainingContent;
                
                if (i < paragraphs.length - 1) {
                  // Add remaining paragraphs
                  overflowContent += '\n\n' + remainingParagraphsToMarkdown(paragraphs.slice(i + 1));
                }
                break;
              }
              
              page.drawText(removeZeroWidth(lines[j]), {
                x: margin,
                y: currentY,
                font: font,
                size: textFontSize,
                color: rgb(0, 0, 0),
              });
              
              currentY -= textFontSize * lineSpacing;
            }
          }
          
          // Add space after paragraphs
          currentY -= textFontSize * 0.7;
        }
      }
      
      // Draw page number and copyright
      drawPageFooter(page, pageIndex + 1, width, height, margin, regularFont);
      
      // If we have overflow but no more pages, add a new page
      if (overflowContent && pageIndex === pageContents.length - 1) {
        console.log(`[pdf-generator] Adding extra page for overflow content`);
        pageContents.push('');
      }
    }

    // Serialize the PDFDocument to bytes
    const pdfBytes = await pdfDoc.save();
    console.log(`[pdf-generator] PDF generated successfully (${pdfBytes.length} bytes) with ${pdfDoc.getPageCount()} pages.`);
    return pdfBytes;

  } catch (error) {
    console.error("[pdf-generator] Error generating PDF:", error);
    throw new Error(`Failed to generate PDF report: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Convert remaining paragraphs back to markdown.
 * Ensures no form-feed artifacts are included.
 */
function remainingParagraphsToMarkdown(paragraphs) {
  return paragraphs.map(para => {
    // Clean any form-feed artifacts
    const cleanContent = para.content.replace(/\\f/g, '').replace(/\f/g, '');
    
    if (para.type === 'heading1') {
      return `# ${cleanContent}`;
    } else if (para.type === 'heading2') {
      return `## ${cleanContent}`;
    } else if (para.type === 'heading3') {
      return `### ${cleanContent}`;
    } else if (para.type === 'bullet') {
      return cleanContent; // Already includes the * prefix
    } else if (para.type === 'numbered') {
      return cleanContent; // Already includes the number and period
    } else {
      return cleanContent;
    }
  }).join('\n\n');
}

/**
 * Pre-process content to identify paragraphs and their types.
 * Also cleans any form-feed artifacts.
 */
function preprocessContent(content: string): { type: string, content: string }[] {
  // Clean any form-feed artifacts in the input and remove zero-width characters
  content = content.replace(/\\f/g, '').replace(/\f/g, '');
  content = removeZeroWidth(content);
  
  const lines = content.split('\n');
  const paragraphs: { type: string, content: string }[] = [];
  let currentParagraph = '';
  let currentType = 'text';
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    // Skip empty lines
    if (line === '') {
      if (currentParagraph) {
        paragraphs.push({ type: currentType, content: currentParagraph });
        currentParagraph = '';
        currentType = 'text';
      }
      continue;
    }
    
    // Skip lines that are just form-feed artifacts
    if (line === '\\f' || line === '\f') {
      continue;
    }
    
    // Check for headings
    if (line.startsWith('# ')) {
      // If we have accumulated text, add it as a paragraph
      if (currentParagraph) {
        paragraphs.push({ type: currentType, content: currentParagraph });
        currentParagraph = '';
      }
      
      paragraphs.push({ type: 'heading1', content: line.substring(2) });
      currentType = 'text';
      continue;
    }
    
    if (line.startsWith('## ')) {
      // If we have accumulated text, add it as a paragraph
      if (currentParagraph) {
        paragraphs.push({ type: currentType, content: currentParagraph });
        currentParagraph = '';
      }
      
      paragraphs.push({ type: 'heading2', content: line.substring(3) });
      currentType = 'text';
      continue;
    }
    
    if (line.startsWith('### ')) {
      // If we have accumulated text, add it as a paragraph
      if (currentParagraph) {
        paragraphs.push({ type: currentType, content: currentParagraph });
        currentParagraph = '';
      }
      
      paragraphs.push({ type: 'heading3', content: line.substring(4) });
      currentType = 'text';
      continue;
    }
    
    // Check for bullet points
    if (line.startsWith('* ') || line.startsWith('- ') || line.startsWith('• ')) {
      // If we have accumulated text, add it as a paragraph
      if (currentParagraph) {
        paragraphs.push({ type: currentType, content: currentParagraph });
        currentParagraph = '';
      }
      
      paragraphs.push({ type: 'bullet', content: line });
      currentType = 'text';
      continue;
    }
    
    // Check for numbered points - match digits followed by period and space
    if (/^\d+\.\s/.test(line)) {
      // If we have accumulated text, add it as a paragraph
      if (currentParagraph) {
        paragraphs.push({ type: currentType, content: currentParagraph });
        currentParagraph = '';
      }
      
      paragraphs.push({ type: 'numbered', content: line });
      currentType = 'text';
      continue;
    }
    
    // For regular text, accumulate into the current paragraph
    if (currentParagraph === '') {
      currentParagraph = line;
    } else {
      // If we're continuing a paragraph, add a space
      currentParagraph += ' ' + line;
    }
  }
  
  // Add the last paragraph if there is one
  if (currentParagraph) {
    paragraphs.push({ type: currentType, content: currentParagraph });
  }
  
  return paragraphs;
}

/**
 * Process text for inline markup (bold, italic).
 * Also cleans any form-feed artifacts.
 */
function processInlineMarkup(text: string): { text: string, format: 'normal' | 'bold' | 'italic' }[] {
  // Clean any form-feed artifacts and remove zero-width characters
  text = text.replace(/\\f/g, '').replace(/\f/g, '');
  text = removeZeroWidth(text);
  
  const segments: { text: string, format: 'normal' | 'bold' | 'italic' }[] = [];
  
  // Process Bold **text** formatting first
  const boldPattern = /\*\*([^*]+?)\*\*/g;
  let lastIndex = 0;
  let match;
  
  // First pass: extract bold text
  while ((match = boldPattern.exec(text)) !== null) {
    // Add normal text before the match
    if (match.index > lastIndex) {
      segments.push({
        text: text.substring(lastIndex, match.index),
        format: 'normal'
      });
    }
    
    // Add the bold text
    segments.push({
      text: match[1],
      format: 'bold'
    });
    
    lastIndex = match.index + match[0].length;
  }
  
  // Add any remaining text after the last match
  if (lastIndex < text.length) {
    segments.push({
      text: text.substring(lastIndex),
      format: 'normal'
    });
  }
  
  // If no bold segments were found, just use the original text
  if (segments.length === 0) {
    segments.push({
      text: text,
      format: 'normal'
    });
  }
  
  // Second pass: process italic text in normal segments, excluding bullet points
  const result: { text: string, format: 'normal' | 'bold' | 'italic' }[] = [];
  
  for (const segment of segments) {
    if (segment.format !== 'normal') {
      result.push(segment);
      continue;
    }
    
    // Process each line separately to handle bullet points correctly
    const lines = segment.text.split('\n');
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      
      // Skip processing for bullet point lines (starting with * or - plus space)
      if (line.trim().match(/^[*-]\s/)) {
        // Keep bullet lines as normal text
        result.push({
          text: line + (i < lines.length - 1 ? '\n' : ''),
          format: 'normal'
        });
      } else {
        // Improved italic pattern that better distinguishes true italic formatting
        // from asterisks used in bullet points or within words
        // This pattern matches both single words and phrases in italics
        const italicPattern = /(?:^|\s|\()\*([^*\s][^*]*?[^\s*]?)\*(?=$|\s|[.,;:!?)])/g;
        let lineLastIndex = 0;
        let italicMatch;
        
        // First try to find italic patterns with the improved regex
        let foundItalics = false;
        const processedSegments = [];
        
        while ((italicMatch = italicPattern.exec(line)) !== null) {
          foundItalics = true;
          const matchStart = italicMatch.index + italicMatch[0].indexOf('*');
          const matchEnd = matchStart + italicMatch[1].length + 2; // +2 for the asterisks
          
          // Add normal text before the match
          if (matchStart > lineLastIndex) {
            processedSegments.push({
              text: line.substring(lineLastIndex, matchStart),
              format: 'normal'
            });
          }
          
          // Add italic text (without the asterisks)
          processedSegments.push({
            text: italicMatch[1],
            format: 'italic'
          });
          
          lineLastIndex = matchEnd;
        }
        
        // If no italic was found with the complex pattern, try a simpler pattern for standalone words
        if (!foundItalics) {
          // Reset for the simpler pattern - find simple *word* patterns
          lineLastIndex = 0;
          const simpleItalicPattern = /\b\*([a-zA-Z0-9]+)\*\b/g;
          
          while ((italicMatch = simpleItalicPattern.exec(line)) !== null) {
            foundItalics = true;
            const matchStart = italicMatch.index;
            const matchEnd = matchStart + italicMatch[0].length;
            
            // Add normal text before the match
            if (matchStart > lineLastIndex) {
              processedSegments.push({
                text: line.substring(lineLastIndex, matchStart),
                format: 'normal'
              });
            }
            
            // Add italic text (without the asterisks)
            processedSegments.push({
              text: italicMatch[1],
              format: 'italic'
            });
            
            lineLastIndex = matchEnd;
          }
          
          // Add any remaining text after processing with the simple pattern
          if (foundItalics) {
            if (lineLastIndex < line.length) {
              processedSegments.push({
                text: line.substring(lineLastIndex) + (i < lines.length - 1 ? '\n' : ''),
                format: 'normal'
              });
            } else if (i < lines.length - 1) {
              processedSegments.push({
                text: '\n',
                format: 'normal'
              });
            }
          }
        }
        
        // If we found any italic text with either pattern, add the processed segments
        if (foundItalics) {
          result.push(...processedSegments);
        } else {
          // If no italic was found at all, keep the line as normal text
          result.push({
            text: line + (i < lines.length - 1 ? '\n' : ''),
            format: 'normal'
          });
        }
      }
    }
  }
  
  return result.length > 0 ? result : segments;
}

/**
 * Wraps text to fit within a given width
 */
function wrapText(text: string, font: PDFFont, fontSize: number, maxWidth: number): string[] {
  // Sanitize text before processing to prevent WinAnsi encoding errors
  text = removeZeroWidth(text);
  
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let currentLine = '';

  for (const word of words) {
    // Skip empty words
    if (!word) continue;
    
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    const width = font.widthOfTextAtSize(testLine, fontSize);
    
    if (width <= maxWidth) {
      currentLine = testLine;
    } else {
      if (currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        // If a single word is too long, force it onto a line
        lines.push(word);
        currentLine = '';
      }
    }
  }
  
  if (currentLine) {
    lines.push(currentLine);
  }
  
  return lines;
}

/**
 * Draw page number and copyright footer
 */
function drawPageFooter(
  page: any,
  pageNumber: number,
  pageWidth: number,
  pageHeight: number,
  margin: number,
  font: PDFFont
) {
  // Draw copyright text at bottom left
  const copyrightText = "© Valize 2025";
  const copyrightFontSize = 8;
  page.drawText(removeZeroWidth(copyrightText), {
    x: margin,
    y: margin - 15,
    font: font,
    size: copyrightFontSize,
    color: rgb(0.4, 0.4, 0.4)
  });
  
  // Draw page number at bottom right
  const pageNumberText = `${pageNumber}`;
  const pageNumWidth = font.widthOfTextAtSize(pageNumberText, copyrightFontSize);
  page.drawText(removeZeroWidth(pageNumberText), {
    x: pageWidth - margin - pageNumWidth,
    y: margin - 15,
    font: font,
    size: copyrightFontSize,
    color: rgb(0.4, 0.4, 0.4)
  });
}