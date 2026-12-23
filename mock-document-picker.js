export const types = {
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  images: 'image/*',
};

export const errorCodes = {
  OPERATION_CANCELED: 'OPERATION_CANCELED',
  IN_PROGRESS: 'IN_PROGRESS',
};

export const isErrorWithCode = (error) => false;

export const pick = async (options = {}) => {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input');
    input.type = 'file';
    
    // Support multiple selections if requested
    if (options.allowMultiSelection) {
      input.multiple = true;
    }

    if (options.type && Array.isArray(options.type)) {
       input.accept = options.type.join(',');
    }

    input.onchange = (e) => {
      const files = Array.from(e.target.files);
      if (!files || files.length === 0) {
         return reject({ code: 'OPERATION_CANCELED' });
      }
      
      const mappedFiles = files.map(file => ({
        uri: URL.createObjectURL(file),
        name: file.name,
        type: file.type,
        size: file.size,
        file: file // Useful if the web fetcher needs the raw File object
      }));
      
      resolve(mappedFiles);
    };

    // Trigger file dialog
    input.click();
  });
};

export default {
  types,
  errorCodes,
  isErrorWithCode,
  pick,
};
