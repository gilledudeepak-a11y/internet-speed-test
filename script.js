const TEST_SERVER = "https://speed.cloudflare.com";

async function measurePing() {

    let times = [];

    for (let i = 0; i < 5; i++) {

        let start = performance.now();

        await fetch(TEST_SERVER + "/__down?bytes=0", {
            cache: "no-store"
        });

        let end = performance.now();

        times.push(end - start);
    }

    return times.reduce((a, b) => a + b) / times.length;
}


async function measureDownload() {

    let size = 10 * 1024 * 1024;

    let start = performance.now();

    let response = await fetch(
        TEST_SERVER + "/__down?bytes=" + size,
        { cache: "no-store" }
    );

    if (!response.ok) {
        throw new Error("Download test failed");
    }

    let data = await response.arrayBuffer();

    let end = performance.now();

    let seconds = (end - start) / 1000;

    return (data.byteLength * 8) / seconds / 1000000;
}


async function measureUpload() {

    let size = 5 * 1024 * 1024;

    let data = new Uint8Array(size);

    let start = performance.now();

    let response = await fetch(TEST_SERVER + "/__up", {

        method: "POST",

        body: data,

        headers: {
            "Content-Type": "application/octet-stream"
        }

    });

    if (!response.ok) {
        throw new Error("Upload test failed");
    }

    await response.arrayBuffer();

    let end = performance.now();

    let seconds = (end - start) / 1000;

    return (size * 8) / seconds / 1000000;
}


async function startTest() {

    const button = document.getElementById("startBtn");

    button.disabled = true;

    try {

        document.getElementById("status").innerText =
            "Checking Ping...";

        let ping = await measurePing();

        document.getElementById("ping").innerText =
            ping.toFixed(2) + " ms";


        document.getElementById("status").innerText =
            "Testing Download Speed...";

        let download = await measureDownload();

        document.getElementById("download").innerText =
            download.toFixed(2) + " Mbps";


        document.getElementById("speed").innerText =
            download.toFixed(1);


        document.getElementById("status").innerText =
            "Testing Upload Speed...";

        let upload = await measureUpload();

        document.getElementById("upload").innerText =
            upload.toFixed(2) + " Mbps";


        document.getElementById("status").innerText =
            "Speed Test Completed!";

    }

    catch (error) {

        document.getElementById("status").innerText =
            "Test failed: " + error.message;

    }

    finally {

        button.disabled = false;

    }
}