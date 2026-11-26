const fs = require('fs');
const path = require('path');

console.log('=== APLICANDO REGISTRO SANITARIO (RECESS) Nº 10106217 ===');

function getHtmlFiles(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  for (const file of list) {
    if (file === '.git' || file === 'wp-content' || file === 'wp-includes' || file === 'src_theme') continue;
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat && stat.isDirectory()) {
      results = results.concat(getHtmlFiles(fullPath));
    } else if (file.endsWith('.html')) {
      results.push(fullPath);
    }
  }
  return results;
}

// 1. Update footers in all HTML files
const htmlFiles = getHtmlFiles('.');
let footerUpdated = 0;
const footerRegex = /(<div class="cv-footer-legal-integrated">\r?\n\s*<span>© 2026 Clínica Vocal Cristina Iglesias<\/span>)(\r?\n)(\s*<div class="cv-footer-legal-links">)/;

for (const file of htmlFiles) {
  let content = fs.readFileSync(file, 'utf8');
  if (content.includes('Registro Sanitario (RECESS) Nº 10106217')) {
    // already present
  } else if (footerRegex.test(content)) {
    content = content.replace(footerRegex, (match, p1, nl, p2) => {
      const indent = p1.match(/\r?\n(\s*)<span>/)[1];
      return `${p1}${nl}${indent}<span>Registro Sanitario (RECESS) Nº 10106217</span>${nl}${p2}`;
    });
    fs.writeFileSync(file, content, 'utf8');
    footerUpdated++;
  } else {
    console.warn(`[Footer NOT matched]: ${file}`);
  }
}
console.log(`Footers checked. Updated ${footerUpdated} files.`);

// 2. Update src_theme/footer.php
const phpFooterPath = path.join('src_theme', 'footer.php');
if (fs.existsSync(phpFooterPath)) {
  let phpFooter = fs.readFileSync(phpFooterPath, 'utf8');
  if (!phpFooter.includes('10106217')) {
    const phpRegex = /(<span>© <\?php echo esc_html\(date\('Y'\)\); \?> Clínica Vocal Cristina Iglesias<\/span>)(\r?\n)/;
    if (phpRegex.test(phpFooter)) {
      phpFooter = phpFooter.replace(phpRegex, `$1$2                    <span>Registro Sanitario (RECESS) Nº 10106217</span>$2`);
      fs.writeFileSync(phpFooterPath, phpFooter, 'utf8');
      console.log(`Updated ${phpFooterPath}`);
    }
  }
}

// 3. Update aviso-legal.html & aviso-legal/index.html
for (const alPath of ['aviso-legal.html', path.join('aviso-legal', 'index.html')]) {
  if (fs.existsSync(alPath)) {
    let content = fs.readFileSync(alPath, 'utf8');
    if (content.includes('Tipología y Denominación Autorizada')) {
      console.log(`[Aviso Legal already updated]: ${alPath}`);
    } else {
      const marker = '<span>Clínica Vocal · Logopedia y Psicología Sanitaria</span>';
      const idx = content.indexOf(marker);
      if (idx !== -1) {
        const afterIdx = content.indexOf('</div>', idx);
        if (afterIdx !== -1) {
          const endDivIdx = afterIdx + '</div>'.length;
          const nl = content.includes('\r\n') ? '\r\n' : '\n';
          const addition = `${nl}                <div class="cv-legal-id-item">${nl}                    <strong>Registro Sanitario Oficial</strong>${nl}                    <span>Registro de Centros, Establecimientos y Servicios Sanitarios de Extremadura (RECESS) · Nº 10106217</span>${nl}                </div>${nl}                <div class="cv-legal-id-item">${nl}                    <strong>Tipología y Denominación Autorizada</strong>${nl}                    <span>Consulta de otros Profesionales Sanitarios · CLÍNICA VOCAL CRISTINA IGLESIAS</span>${nl}                </div>`;
          content = content.substring(0, endDivIdx) + addition + content.substring(endDivIdx);
          fs.writeFileSync(alPath, content, 'utf8');
          console.log(`Updated legal identity in ${alPath}`);
        }
      } else {
        console.warn(`[Marker not found in ${alPath}]`);
      }
    }
  }
}

// 4. Update contacto.html & contacto/index.html
for (const cPath of ['contacto.html', path.join('contacto', 'index.html')]) {
  if (fs.existsSync(cPath)) {
    let content = fs.readFileSync(cPath, 'utf8');
    if (!content.includes('Centro Sanitario Autorizado')) {
      const cRegex = /(<p class="cvx-hours"><svg class="cvx-i" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="8.5"\/><path d="M12 7.5V12l3 2"\/><\/svg><span><strong>Lunes a Viernes: 9:00 – 14:00 \| 16:00 – 20:00<\/strong> · Atención personalizada con cita previa<\/span><\/p>)(\r?\n)/;
      if (cRegex.test(content)) {
        content = content.replace(cRegex, `$1$2            <p class="cvx-hours" style="margin-top:10px;"><svg class="cvx-i" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 3 5 6v5.5c0 4.2 3 7.6 7 9.5 4-1.9 7-5.3 7-9.5V6l-7-3Z"/><path d="m9 12 2 2 4-4"/></svg><span><strong>Centro Sanitario Autorizado:</strong> Reg. Sanitario Extremadura (RECESS) Nº 10106217</span></p>$2`);
        fs.writeFileSync(cPath, content, 'utf8');
        console.log(`Updated contact in ${cPath}`);
      }
    }
  }
}

// 5. Update JSON-LD schema
for (const pPath of [path.join('centros', 'plasencia.html'), path.join('centros', 'plasencia', 'index.html')]) {
  if (fs.existsSync(pPath)) {
    let content = fs.readFileSync(pPath, 'utf8');
    if (!content.includes('"identifier":"10106217"')) {
      const oldSchema = `{"@context":"https://schema.org","@type":"MedicalBusiness","@id":"/centros/plasencia/#centro","name":"Clínica Vocal Plasencia","url":"/centros/plasencia/","telephone":"+34611169264","address":{"@type":"PostalAddress","streetAddress":"Calle Sierra de Tormantos, 22","postalCode":"10600","addressLocality":"Plasencia","addressRegion":"Cáceres","addressCountry":"ES"}}`;
      const newSchema = `{"@context":"https://schema.org","@type":"MedicalBusiness","@id":"/centros/plasencia/#centro","name":"Clínica Vocal Plasencia","legalName":"CLÍNICA VOCAL CRISTINA IGLESIAS","identifier":"10106217","url":"/centros/plasencia/","telephone":"+34611169264","address":{"@type":"PostalAddress","streetAddress":"Calle Sierra de Tormantos, 22","postalCode":"10600","addressLocality":"Plasencia","addressRegion":"Cáceres","addressCountry":"ES"}}`;
      if (content.includes(oldSchema)) {
        content = content.replace(oldSchema, newSchema);
        fs.writeFileSync(pPath, content, 'utf8');
        console.log(`Updated JSON-LD schema in ${pPath}`);
      }
    }
  }
}

for (const nPath of [path.join('centros', 'navaconcejo.html'), path.join('centros', 'navaconcejo', 'index.html')]) {
  if (fs.existsSync(nPath)) {
    let content = fs.readFileSync(nPath, 'utf8');
    if (!content.includes('"identifier":"10106217"')) {
      const oldSchema = `{"@context":"https://schema.org","@type":"MedicalBusiness","@id":"/centros/navaconcejo/#centro","name":"Clínica Vocal Navaconcejo","url":"/centros/navaconcejo/","telephone":"+34611169264","address":{"@type":"PostalAddress","streetAddress":"Avenida de Extremadura, 117","postalCode":"10613","addressLocality":"Navaconcejo","addressRegion":"Cáceres","addressCountry":"ES"}}`;
      const newSchema = `{"@context":"https://schema.org","@type":"MedicalBusiness","@id":"/centros/navaconcejo/#centro","name":"Clínica Vocal Navaconcejo","legalName":"CLÍNICA VOCAL CRISTINA IGLESIAS","identifier":"10106217","url":"/centros/navaconcejo/","telephone":"+34611169264","address":{"@type":"PostalAddress","streetAddress":"Avenida de Extremadura, 117","postalCode":"10613","addressLocality":"Navaconcejo","addressRegion":"Cáceres","addressCountry":"ES"}}`;
      if (content.includes(oldSchema)) {
        content = content.replace(oldSchema, newSchema);
        fs.writeFileSync(nPath, content, 'utf8');
        console.log(`Updated JSON-LD schema in ${nPath}`);
      }
    }
  }
}

const indexPath = 'index.html';
if (fs.existsSync(indexPath)) {
  let content = fs.readFileSync(indexPath, 'utf8');
  if (!content.includes('application/ld+json')) {
    const indexSchema = `<script type="application/ld+json">{"@context":"https://schema.org","@type":"MedicalBusiness","@id":"https://www.clinicavocal.es/#clinica","name":"Clínica Vocal Cristina Iglesias","alternateName":"Clínica Vocal","legalName":"CLÍNICA VOCAL CRISTINA IGLESIAS","url":"https://www.clinicavocal.es/","telephone":"+34611169264","identifier":"10106217","taxID":"44412489H","medicalSpecialty":["SpeechPathology","Psychology"],"address":[{"@type":"PostalAddress","streetAddress":"Calle Sierra de Tormantos, 22","postalCode":"10600","addressLocality":"Plasencia","addressRegion":"Cáceres","addressCountry":"ES"},{"@type":"PostalAddress","streetAddress":"Avenida de Extremadura, 117","postalCode":"10613","addressLocality":"Navaconcejo","addressRegion":"Cáceres","addressCountry":"ES"}]}</script>`;
    content = content.replace('</head>', `${indexSchema}\n</head>`);
    fs.writeFileSync(indexPath, content, 'utf8');
    console.log(`Added JSON-LD schema to ${indexPath}`);
  }
}

console.log('=== TODOS LOS CAMBIOS COMPLETADOS SATISFACTORIAMENTE ===');
