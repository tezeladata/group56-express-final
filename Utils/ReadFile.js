const {readFile} = require("fs/promises");

const ReadFile = async (database) => {
    try {
        const data = await readFile(database, "utf-8");
        const result = await JSON.parse(data);
        return result;
    } catch(err) {
        return {err}
    }
};

module.exports = ReadFile