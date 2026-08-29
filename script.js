/* =========================================
   COLORLY
   PERSONAL COLOR ANALYSIS
========================================= */


/* =========================================
   ELEMENT
========================================= */

const cameraBtn = document.getElementById("cameraBtn");
const galleryBtn = document.getElementById("galleryBtn");

const cameraInput = document.getElementById("cameraInput");
const galleryInput = document.getElementById("galleryInput");

const photoPreview = document.getElementById("photoPreview");
const emptyPhoto = document.getElementById("emptyPhoto");

const analyzeBtn = document.getElementById("analyzeBtn");
const scan = document.getElementById("scan");

const beforeResult = document.getElementById("beforeResult");
const afterResult = document.getElementById("afterResult");

const canvas = document.getElementById("canvas");

let hasPhoto = false;
let currentStream = null;


/* =========================================
   KAMERA
========================================= */

cameraBtn.addEventListener("click", async function () {

    if (!navigator.mediaDevices ||
        !navigator.mediaDevices.getUserMedia) {

        alert(
            "Browser kamu tidak mendukung kamera langsung."
        );

        return;
    }


    try {

        currentStream =
            await navigator.mediaDevices.getUserMedia({

                video: {
                    facingMode: {
                        ideal: "user"
                    }
                },

                audio: false

            });


        openCamera(currentStream);

    }

    catch (error) {

        console.log(error);

        alert(
            "Kamera tidak dapat dibuka.\n\n" +
            "Pastikan izin kamera sudah diberikan " +
            "dan website menggunakan HTTPS."
        );

    }

});


/* =========================================
   CAMERA MODAL
========================================= */

function openCamera(stream) {

    const modal =
        document.createElement("div");

    modal.className =
        "camera-modal";


    modal.innerHTML = `

        <div class="camera-container">

            <div class="camera-header">

                <span>
                    Take your photo ♡
                </span>

                <button id="closeCamera">
                    ×
                </button>

            </div>


            <video
                id="cameraVideo"
                autoplay
                playsinline
            ></video>


            <div class="camera-controls">

                <button id="capturePhoto">

                    <span>●</span>

                    Take photo

                </button>

            </div>

        </div>

    `;


    document.body.appendChild(modal);


    const video =
        document.getElementById("cameraVideo");


    video.srcObject =
        stream;


    /* =====================================
       CLOSE
    ===================================== */

    document
        .getElementById("closeCamera")
        .addEventListener(
            "click",
            function () {

                stopCamera();

                modal.remove();

            }
        );


    /* =====================================
       CAPTURE
    ===================================== */

    document
        .getElementById("capturePhoto")
        .addEventListener(
            "click",
            function () {

                capturePhoto(
                    video,
                    modal
                );

            }
        );

}


/* =========================================
   AMBIL FOTO
========================================= */

function capturePhoto(video, modal) {

    const canvas =
        document.createElement("canvas");


    const width =
        video.videoWidth;

    const height =
        video.videoHeight;


    if (!width || !height) {

        alert(
            "Kamera belum siap. Coba lagi."
        );

        return;
    }


    canvas.width =
        width;

    canvas.height =
        height;


    const context =
        canvas.getContext("2d");


    /*
        Mirror foto supaya terasa
        seperti kamera depan HP.
    */

    context.translate(
        width,
        0
    );

    context.scale(
        -1,
        1
    );


    context.drawImage(
        video,
        0,
        0,
        width,
        height
    );


    const image =
        canvas.toDataURL(
            "image/jpeg",
            0.9
        );


    showPhoto(image);


    stopCamera();

    modal.remove();

}


/* =========================================
   STOP CAMERA
========================================= */

function stopCamera() {

    if (!currentStream) {
        return;
    }


    currentStream
        .getTracks()
        .forEach(
            function (track) {

                track.stop();

            }
        );


    currentStream =
        null;

}


/* =========================================
   GALERI
========================================= */

galleryBtn.addEventListener(
    "click",
    function () {

        galleryInput.click();

    }
);


galleryInput.addEventListener(
    "change",
    function (event) {

        const file =
            event.target.files[0];


        if (!file) {
            return;
        }


        readImageFile(file);

    }
);


/* =========================================
   CAMERA INPUT FALLBACK
========================================= */

cameraInput.addEventListener(
    "change",
    function (event) {

        const file =
            event.target.files[0];


        if (!file) {
            return;
        }


        readImageFile(file);

    }
);


/* =========================================
   READ IMAGE
========================================= */

function readImageFile(file) {

    if (!file.type.startsWith("image/")) {

        alert(
            "File yang dipilih harus berupa foto."
        );

        return;
    }


    const reader =
        new FileReader();


    reader.onload =
        function (event) {

            showPhoto(
                event.target.result
            );

        };


    reader.readAsDataURL(file);

}


/* =========================================
   SHOW PHOTO
========================================= */

function showPhoto(image) {

    photoPreview.src =
        image;


    photoPreview.style.display =
        "block";


    emptyPhoto.style.display =
        "none";


    hasPhoto =
        true;


    analyzeBtn.disabled =
        false;


    analyzeBtn.textContent =
        "Analyze my colors →";


    beforeResult.style.display =
        "block";


    afterResult.hidden =
        true;

}


/* =========================================
   ANALYZE
========================================= */

analyzeBtn.addEventListener(
    "click",
    function () {

        if (!hasPhoto) {

            alert(
                "Ambil foto atau pilih foto dari galeri dulu ♡"
            );

            return;
        }


        analyzeBtn.disabled =
            true;


        analyzeBtn.textContent =
            "Reading your colors...";


        scan.classList.remove(
            "active"
        );


        void scan.offsetWidth;


        scan.classList.add(
            "active"
        );


        setTimeout(
            function () {

                analyzeImage();

            },
            1500
        );

    }
);


/* =========================================
   ANALYZE IMAGE
========================================= */

function analyzeImage() {

    const image =
        new Image();


    image.onload =
        function () {

            const size =
                150;


            canvas.width =
                size;

            canvas.height =
                size;


            const context =
                canvas.getContext(
                    "2d"
                );


            context.drawImage(
                image,
                0,
                0,
                size,
                size
            );


            const pixels =
                context.getImageData(
                    0,
                    0,
                    size,
                    size
                ).data;


            let red = 0;
            let green = 0;
            let blue = 0;

            let count = 0;


            for (
                let i = 0;
                i < pixels.length;
                i += 4
            ) {

                const r =
                    pixels[i];

                const g =
                    pixels[i + 1];

                const b =
                    pixels[i + 2];


                const brightness =
                    (r + g + b) / 3;


                /*
                    Skip pixel yang terlalu
                    gelap atau terlalu terang.
                */

                if (
                    brightness > 35 &&
                    brightness < 240
                ) {

                    red += r;
                    green += g;
                    blue += b;

                    count++;

                }

            }


            if (count === 0) {
                count = 1;
            }


            red =
                red / count;

            green =
                green / count;

            blue =
                blue / count;


            const brightness =
                (red + green + blue) / 3;


            const warmth =
                red - blue;


            const saturation =
                Math.max(
                    red,
                    green,
                    blue
                )
                -
                Math.min(
                    red,
                    green,
                    blue
                );


            const result =
                getColorResult(
                    warmth,
                    brightness,
                    saturation
                );


            showResult(result);

            showMakeup(result);

            showFashion(result);


            analyzeBtn.disabled =
                false;


            analyzeBtn.textContent =
                "Analyze again →";


            scan.classList.remove(
                "active"
            );

        };


    image.src =
        photoPreview.src;

}


/* =========================================
   COLOR RESULT
========================================= */

function getColorResult(
    warmth,
    brightness,
    saturation
) {


    /* WARM + LIGHT */

    if (
        warmth > 18 &&
        brightness > 145
    ) {

        return {

            season: "Soft Spring",

            temperature: "Warm",

            undertone: "Warm",

            value: "Light",

            vibe: "Fresh",

            description:
                "Warna hangat dan ringan bisa memberikan kesan fresh. Butter yellow, peach dan soft pink bisa jadi pilihan awal.",

            colors: [
                ["#F6DF8C", "Butter"],
                ["#F4B7A5", "Peach"],
                ["#F3BECD", "Petal"],
                ["#A9DCED", "Sky"],
                ["#C8D7B5", "Sage"]
            ],

            best:
                "Butter yellow + baby pink",

            makeup: {

                vibe: "Fresh & soft",

                circle: "#F3BECD",

                base:
                    "Light natural base",

                baseTip:
                    "Pilih base dengan hasil skin-like dan tidak terlalu matte.",

                blush:
                    "Peachy pink",

                blushTip:
                    "Aplikasikan tipis lalu blend agar hasilnya natural.",

                eyes:
                    "Butter cream + soft brown",

                eyesTip:
                    "Gunakan cream sebagai dasar dan soft brown tipis di bagian luar.",

                lips:
                    "Peach pink / rosy nude",

                lipsTip:
                    "Lip tint dengan warna natural cocok untuk daily.",

                brand:
                    "Emina Cheek Lit",

                price:
                    "± Rp40–48K"

            },

            fashion: {

                title:
                    "Soft & sunny",

                description:
                    "Warna hangat dan ringan membuat outfit terasa fresh dan effortless.",

                colors: [
                    "#F6DF8C",
                    "#F3BECD",
                    "#A9DCED"
                ],

                top:
                    "#F6DF8C",

                topName:
                    "Butter yellow",

                bottom:
                    "#F3EEE4",

                bottomName:
                    "Soft cream",

                accessory:
                    "#F3BECD",

                accessoryName:
                    "Baby pink",

                pairing:
                    "Butter yellow + cream + baby pink",

                outfit:
                    "Atasan butter yellow + jeans light blue + sneakers putih.",

                avoid:
                    "Warna neon yang terlalu kuat jika ingin tampilan soft."

            }

        };

    }


    /* COOL */

    if (warmth < -5) {

        return {

            season: "Soft Summer",

            temperature: "Cool",

            undertone: "Cool",

            value: "Light",

            vibe: "Calm",

            description:
                "Warna dingin yang lembut seperti sky blue, baby pink dan lilac bisa memberikan kesan clean dan dreamy.",

            colors: [
                ["#A9DCED", "Sky"],
                ["#F3BECD", "Petal"],
                ["#C9C4DF", "Lilac"],
                ["#BBD6D5", "Mist"],
                ["#DED6E0", "Mauve"]
            ],

            best:
                "Sky blue + baby pink",

            makeup: {

                vibe: "Cool & dreamy",

                circle: "#A9DCED",

                base:
                    "Natural satin base",

                baseTip:
                    "Pilih base natural dan hindari warna yang terlalu orange.",

                blush:
                    "Baby pink",

                blushTip:
                    "Gunakan sedikit supaya hasil tetap soft.",

                eyes:
                    "Taupe + soft grey",

                eyesTip:
                    "Warna muted cocok untuk daily makeup.",

                lips:
                    "Rosy pink",

                lipsTip:
                    "Pilih pink yang tidak terlalu orange.",

                brand:
                    "Emina Tinted Balm",

                price:
                    "± Rp31–40K"

            },

            fashion: {

                title:
                    "Soft & dreamy",

                description:
                    "Pastel dingin membuat outfit terlihat clean, ringan dan santai.",

                colors: [
                    "#A9DCED",
                    "#F3BECD",
                    "#C9C4DF"
                ],

                top:
                    "#A9DCED",

                topName:
                    "Sky blue",

                bottom:
                    "#F5F0EA",

                bottomName:
                    "Soft cream",

                accessory:
                    "#F3BECD",

                accessoryName:
                    "Baby pink",

                pairing:
                    "Sky blue + baby pink + cream",

                outfit:
                    "Kemeja sky blue + rok cream + tas baby pink.",

                avoid:
                    "Orange yang sangat warm jika ingin mempertahankan kesan cool."

            }

        };

    }


    /* DEEP */

    if (brightness < 105) {

        return {

            season: "Deep Autumn",

            temperature: "Deep",

            undertone: "Warm",

            value: "Deep",

            vibe: "Rich",

            description:
                "Warna earthy dan lebih dalam dapat memberikan kontras yang menarik.",

            colors: [
                ["#C18B5B", "Caramel"],
                ["#778C62", "Olive"],
                ["#A85D58", "Rose"],
                ["#D4B66D", "Gold"],
                ["#687487", "Slate"]
            ],

            best:
                "Caramel + olive + soft gold",

            makeup: {

                vibe: "Warm & elegant",

                circle: "#A85D58",

                base:
                    "Natural warm base",

                baseTip:
                    "Pilih warna base yang mendekati kulit tanpa membuatnya terlalu orange.",

                blush:
                    "Warm rose",

                blushTip:
                    "Blend sampai soft agar tidak terlihat terlalu berat.",

                eyes:
                    "Brown + soft gold",

                eyesTip:
                    "Sedikit shimmer gold bisa membuat makeup lebih hidup.",

                lips:
                    "Warm rose / brick nude",

                lipsTip:
                    "Warna hangat cocok untuk daily look.",

                brand:
                    "Wardah Colorfit",

                price:
                    "± Rp60–90K"

            },

            fashion: {

                title:
                    "Warm & grounded",

                description:
                    "Warna earthy memberikan kesan mature tetapi tetap effortless.",

                colors: [
                    "#C18B5B",
                    "#778C62",
                    "#A85D58"
                ],

                top:
                    "#778C62",

                topName:
                    "Olive",

                bottom:
                    "#C9B89A",

                bottomName:
                    "Beige",

                accessory:
                    "#D4B66D",

                accessoryName:
                    "Soft gold",

                pairing:
                    "Olive + beige + soft gold",

                outfit:
                    "Atasan olive + celana beige + aksesori gold.",

                avoid:
                    "Pastel yang sangat pucat jika ingin tampilan lebih balanced."

            }

        };

    }


    /* BALANCED */

    return {

        season: "Balanced",

        temperature: "Easy",

        undertone: "Balanced",

        value: "Medium",

        vibe: "Natural",

        description:
            "Hasil foto terlihat cukup seimbang. Kamu punya banyak ruang untuk bereksperimen dengan warna.",

        colors: [
            ["#F6DF8C", "Butter"],
            ["#A9DCED", "Sky"],
            ["#F3BECD", "Petal"],
            ["#C8D7B5", "Sage"],
            ["#DED6C9", "Cream"]
        ],

        best:
            "Butter yellow + sky blue + baby pink",

        makeup: {

            vibe: "Natural & playful",

            circle: "#F3BECD",

            base:
                "Natural skin-like base",

            baseTip:
                "Gunakan base tipis supaya hasilnya tetap natural.",

            blush:
                "Soft pink",

            blushTip:
                "Baby pink atau peach bisa dicoba.",

            eyes:
                "Soft brown + cream",

            eyesTip:
                "Cocok untuk daily makeup yang simpel.",

            lips:
                "Rosy nude",

            lipsTip:
                "Pilih nude yang masih punya sedikit warna pink.",

            brand:
                "Emina Cheek Lit",

            price:
                "± Rp40–48K"

        },

        fashion: {

            title:
                "Easy & playful",

            description:
                "Butter yellow, sky blue dan baby pink gampang dipadukan untuk outfit sehari-hari.",

            colors: [
                "#F6DF8C",
                "#A9DCED",
                "#F3BECD"
            ],

            top:
                "#A9DCED",

            topName:
                "Sky blue",

            bottom:
                "#F7F1E5",

            bottomName:
                "Cream",

            accessory:
                "#F3BECD",

            accessoryName:
                "Baby pink",

            pairing:
                "Sky blue + cream + baby pink",

            outfit:
                "Top sky blue + cream pants + baby pink bag.",

            avoid:
                "Tidak ada warna wajib dihindari. Coba warna yang membuat kamu nyaman."

        }

    };

}


/* =========================================
   SHOW RESULT
========================================= */

function showResult(data) {

    document.getElementById("season").textContent =
        data.season;


    document.getElementById("temperature").textContent =
        data.temperature;


    document.getElementById("undertone").textContent =
        data.undertone;


    document.getElementById("value").textContent =
        data.value;


    document.getElementById("vibe").textContent =
        data.vibe;


    document.getElementById("resultDescription").textContent =
        data.description;


    document.getElementById("bestCombination").textContent =
        data.best;


    const palette =
        document.getElementById("palette");


    palette.innerHTML = "";


    data.colors.forEach(
        function (color) {

            const item =
                document.createElement("div");


            item.className =
                "palette-item";


            item.innerHTML = `

                <div
                    style="background:${color[0]}"
                ></div>

                <span>
                    ${color[1]}
                </span>

            `;


            palette.appendChild(item);

        }
    );


    beforeResult.style.display =
        "none";


    afterResult.hidden =
        false;


    afterResult.animate(
        [
            {
                opacity: 0,
                transform: "translateY(12px)"
            },

            {
                opacity: 1,
                transform: "translateY(0)"
            }
        ],

        {
            duration: 450,
            easing: "ease-out"
        }
    );

}


/* =========================================
   MAKEUP
========================================= */

function showMakeup(data) {

    const makeup =
        data.makeup;


    document.getElementById(
        "makeupVibe"
    ).textContent =
        makeup.vibe;


    document.getElementById(
        "makeupCircle"
    ).style.background =
        makeup.circle;


    document.getElementById(
        "base"
    ).textContent =
        makeup.base;


    document.getElementById(
        "baseTip"
    ).textContent =
        makeup.baseTip;


    document.getElementById(
        "blush"
    ).textContent =
        makeup.blush;


    document.getElementById(
        "blushTip"
    ).textContent =
        makeup.blushTip;


    document.getElementById(
        "eyes"
    ).textContent =
        makeup.eyes;


    document.getElementById(
        "eyesTip"
    ).textContent =
        makeup.eyesTip;


    document.getElementById(
        "lips"
    ).textContent =
        makeup.lips;


    document.getElementById(
        "lipsTip"
    ).textContent =
        makeup.lipsTip;


    document.getElementById(
        "blushBrand"
    ).textContent =
        makeup.brand;


    document.getElementById(
        "blushPrice"
    ).textContent =
        makeup.price;


    document.getElementById(
        "makeupIntro"
    ).textContent =
        "Rekomendasi makeup ini mengikuti hasil color analysis kamu.";

}


/* =========================================
   FASHION
========================================= */

function showFashion(data) {

    const fashion =
        data.fashion;


    document.getElementById(
        "fashionTitle"
    ).textContent =
        fashion.title;


    document.getElementById(
        "fashionDescription"
    ).textContent =
        fashion.description;


    document.getElementById(
        "fashionOne"
    ).style.background =
        fashion.colors[0];


    document.getElementById(
        "fashionTwo"
    ).style.background =
        fashion.colors[1];


    document.getElementById(
        "fashionThree"
    ).style.background =
        fashion.colors[2];


    document.getElementById(
        "topColor"
    ).style.background =
        fashion.top;


    document.getElementById(
        "topName"
    ).textContent =
        fashion.topName;


    document.getElementById(
        "bottomColor"
    ).style.background =
        fashion.bottom;


    document.getElementById(
        "bottomName"
    ).textContent =
        fashion.bottomName;


    document.getElementById(
        "accessoryColor"
    ).style.background =
        fashion.accessory;


    document.getElementById(
        "accessoryName"
    ).textContent =
        fashion.accessoryName;


    document.getElementById(
        "pairing"
    ).textContent =
        fashion.pairing;


    document.getElementById(
        "outfit"
    ).textContent =
        fashion.outfit;


    document.getElementById(
        "avoid"
    ).textContent =
        fashion.avoid;

}


/* =========================================
   SAAT USER MENINGGALKAN HALAMAN
   KAMERA DIHENTIKAN
========================================= */

window.addEventListener(
    "beforeunload",
    function () {

        stopCamera();

    }
);