
const fs = require('node:fs');
const path = require('node:path');
const CleanCSS = require('clean-css');

const inputPath = path.join(__dirname, '../css/style.css');
const outputPath = path.join(__dirname, '../css/style.min.css');

try {
    const source = fs.readFileSync(inputPath, 'utf8');

    const result = new CleanCSS({
        level: 1,
        rebase: false,
        inline: ['none']
    }).minify(source);

    if (result.errors.length > 0) {
        throw new Error(result.errors.join('\n'));
    }

    if (!result.styles.trim()) {
        throw new Error('Generated CSS is empty.');
    }

    if (result.warnings.length > 0) {
        console.warn(result.warnings.join('\n'));
    }

    fs.writeFileSync(outputPath, result.styles, 'utf8');

    const originalSize = Buffer.byteLength(source, 'utf8');
    const minifiedSize = Buffer.byteLength(result.styles, 'utf8');
    const savedBytes = originalSize - minifiedSize;
    const reduction = (savedBytes / originalSize) * 100;

    console.log('\nCSS Minification Successful');
    console.log('---------------------------');
    console.log(`Original CSS : ${originalSize} bytes`);
    console.log(`Minified CSS : ${minifiedSize} bytes`);
    console.log(`Saved        : ${savedBytes} bytes`);
    console.log(`Reduction    : ${reduction.toFixed(2)}%`);
    console.log('Output       : css/style.min.css');

} catch (error) {
    console.error('CSS Minification Failed:');
    console.error(error.message);
    process.exitCode = 1;
}
