try {
    const marked = require('marked');
    const parse = marked.parse || marked;
    console.log('Marked output:');
    console.log(parse('```js\ntest\n```'));
} catch (e) {
    console.error(e);
}
