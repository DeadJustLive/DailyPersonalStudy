import * as pdfjsLib from 'pdfjs-dist';
// Set worker source to use the local worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

export const fileParser = {
  /**
   * Extract raw text from a File object
   */
  async extractText(file: File): Promise<string> {
    const extension = file.name.split('.').pop()?.toLowerCase();
    
    if (file.type === 'text/plain' || file.type === 'text/markdown' || extension === 'txt' || extension === 'md') {
      return this.extractFromText(file);
    } else if (file.type === 'application/pdf' || extension === 'pdf') {
      return this.extractFromPdf(file);
    }
    
    throw new Error(`Formato de archivo no soportado: ${file.name}`);
  },

  /**
   * Basic FileReader for text files
   */
  extractFromText(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as string);
      reader.onerror = () => reject(new Error('Error leyendo archivo de texto'));
      reader.readAsText(file);
    });
  },

  /**
   * Advanced PDF text extraction using pdfjs-dist
   */
  async extractFromPdf(file: File): Promise<string> {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      let fullText = '';
      
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map((item: any) => item.str).join(' ');
        fullText += pageText + '\n\n';
      }
      
      return fullText.trim();
    } catch (error) {
      console.error('Error parsing PDF:', error);
      throw new Error(`Error extrayendo texto del PDF: ${file.name}`);
    }
  }
};
