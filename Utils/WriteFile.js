const {writeFile} = require("fs/promises");

const WriteFile = async (database, info) => {
    try {
        await writeFile(database, JSON.stringify(info), "utf-8");
        return "Data saved successfully";
    } catch(err) {
        return {err}
    }
};

module.exports = WriteFile;