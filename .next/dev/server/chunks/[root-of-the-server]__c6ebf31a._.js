module.exports = [
"[externals]/next/dist/compiled/next-server/app-route-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-route-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
"[externals]/util [external] (util, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("util", () => require("util"));

module.exports = mod;
}),
"[externals]/url [external] (url, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("url", () => require("url"));

module.exports = mod;
}),
"[externals]/http [external] (http, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("http", () => require("http"));

module.exports = mod;
}),
"[externals]/crypto [external] (crypto, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("crypto", () => require("crypto"));

module.exports = mod;
}),
"[externals]/assert [external] (assert, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("assert", () => require("assert"));

module.exports = mod;
}),
"[externals]/querystring [external] (querystring, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("querystring", () => require("querystring"));

module.exports = mod;
}),
"[externals]/buffer [external] (buffer, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("buffer", () => require("buffer"));

module.exports = mod;
}),
"[externals]/zlib [external] (zlib, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("zlib", () => require("zlib"));

module.exports = mod;
}),
"[externals]/https [external] (https, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("https", () => require("https"));

module.exports = mod;
}),
"[externals]/events [external] (events, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("events", () => require("events"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),
"[project]/lib/db.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>__TURBOPACK__default__export__,
    "isPrismaDbUnavailable",
    ()=>isPrismaDbUnavailable
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f40$prisma$2f$client__$5b$external$5d$__$2840$prisma$2f$client$2c$__cjs$2c$__$5b$project$5d2f$node_modules$2f40$prisma$2f$client$29$__ = __turbopack_context__.i("[externals]/@prisma/client [external] (@prisma/client, cjs, [project]/node_modules/@prisma/client)");
;
const globalForPrisma = /*TURBOPACK member replacement*/ __turbopack_context__.g;
const prisma = globalForPrisma.prisma || new __TURBOPACK__imported__module__$5b$externals$5d2f40$prisma$2f$client__$5b$external$5d$__$2840$prisma$2f$client$2c$__cjs$2c$__$5b$project$5d2f$node_modules$2f40$prisma$2f$client$29$__["PrismaClient"]();
if ("TURBOPACK compile-time truthy", 1) globalForPrisma.prisma = prisma;
const isPrismaDbUnavailable = (error)=>{
    const message = typeof error?.message === 'string' ? error.message : '';
    const name = typeof error?.name === 'string' ? error.name : '';
    if (name === 'PrismaClientInitializationError') return true;
    if (message.includes("Can't reach database server")) return true;
    if (message.includes('ECONNREFUSED')) return true;
    return false;
};
const __TURBOPACK__default__export__ = prisma;
}),
"[project]/app/api/auth/[...nextauth]/route.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "GET",
    ()=>handler,
    "POST",
    ()=>handler,
    "authOptions",
    ()=>authOptions
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$auth$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next-auth/index.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$auth$2f$providers$2f$credentials$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next-auth/providers/credentials.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$db$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/db.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$bcryptjs$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/bcryptjs/index.js [app-route] (ecmascript)");
;
;
;
;
const authOptions = {
    providers: [
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$auth$2f$providers$2f$credentials$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["default"])({
            name: 'credentials',
            credentials: {
                email: {
                    label: 'Email',
                    type: 'email'
                },
                password: {
                    label: 'Password',
                    type: 'password'
                }
            },
            async authorize (credentials) {
                const user = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$db$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["default"].user.findUnique({
                    where: {
                        email: credentials.email
                    }
                });
                if (user && __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$bcryptjs$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["default"].compareSync(credentials.password, user.password)) {
                    return {
                        id: user.id,
                        uid: user.uid,
                        email: user.email,
                        name: user.name,
                        avatarPath: user.avatarPath
                    };
                }
                return null;
            }
        })
    ],
    session: {
        strategy: 'jwt'
    },
    callbacks: {
        async jwt ({ token, user, trigger, session }) {
            if (user) {
                token.id = user.id;
                token.uid = user.uid;
                token.name = user.name;
                token.email = user.email;
                token.avatarPath = user.avatarPath;
            }
            if (trigger === 'update' && session) {
                if (session.name !== undefined) token.name = session.name;
                if (session.avatarPath !== undefined) token.avatarPath = session.avatarPath;
            }
            return token;
        },
        async session ({ session, token }) {
            if (session?.user) {
                session.user.id = token.id;
                session.user.uid = token.uid;
                session.user.name = token.name;
                session.user.email = token.email;
                session.user.avatarPath = token.avatarPath;
            }
            return session;
        }
    },
    pages: {
        signIn: '/signin'
    }
};
const handler = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$auth$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["default"])(authOptions);
;
}),
"[project]/app/api/profile/route.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "GET",
    ()=>GET,
    "PUT",
    ()=>PUT
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$auth$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next-auth/index.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$api$2f$auth$2f5b2e2e2e$nextauth$5d2f$route$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/api/auth/[...nextauth]/route.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$db$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/db.js [app-route] (ecmascript)");
;
;
;
async function GET() {
    try {
        const session = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$auth$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getServerSession"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$api$2f$auth$2f5b2e2e2e$nextauth$5d2f$route$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["authOptions"]);
        if (!session?.user?.id) {
            return new Response(JSON.stringify({
                error: 'Unauthorized'
            }), {
                status: 401
            });
        }
        const sessionId = session?.user?.id != null ? String(session.user.id) : '';
        const sessionUid = session?.user?.uid != null ? String(session.user.uid) : '';
        const sessionEmail = session?.user?.email != null ? String(session.user.email) : '';
        const uniqueKeys = Array.from(new Set([
            sessionId,
            sessionUid
        ].filter(Boolean)));
        console.log('[api/profile] session.user.id =', sessionId);
        console.log('[api/profile] session.user.uid =', sessionUid);
        console.log('[api/profile] session.user.email =', sessionEmail);
        console.log('[api/profile] lookup keys =', uniqueKeys);
        const user = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$db$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["default"].user.findFirst({
            where: {
                OR: [
                    ...uniqueKeys.flatMap((key)=>[
                            {
                                id: key
                            },
                            {
                                uid: key
                            }
                        ]),
                    ...sessionEmail ? [
                        {
                            email: sessionEmail
                        }
                    ] : []
                ]
            },
            select: {
                id: true,
                uid: true,
                email: true,
                name: true,
                firstName: true,
                lastName: true,
                phone: true,
                address: true,
                avatarPath: true,
                avatarPosition: true,
                bannerPath: true,
                bannerPosition: true,
                socialLinks: true,
                status: true,
                createdAt: true,
                bio: true,
                isArtist: true,
                artistCategory: true,
                artistSkills: true,
                artistExperience: true,
                artistTitle: true,
                artistDescription: true,
                artistMinPrice: true,
                artistRating: true,
                artistPortfolios: true
            }
        });
        if (user && user.socialLinks) {
            try {
                user.socialLinks = JSON.parse(user.socialLinks);
            } catch (e) {
                user.socialLinks = [];
            }
        }
        console.log('[api/profile] found user =', user ? {
            id: user.id,
            uid: user.uid,
            email: user.email
        } : null);
        if (!user) {
            const userCount = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$db$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["default"].user.count().catch(()=>null);
            console.log('[api/profile] user.count() =', userCount);
            const dbInfo = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$db$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["default"].$queryRawUnsafe("SELECT DATABASE() as db, @@hostname as host, @@port as port, CURRENT_USER() as currentUser").catch(()=>null);
            console.log('[api/profile] dbInfo =', dbInfo);
            const databaseUrl = typeof process.env.DATABASE_URL === 'string' ? process.env.DATABASE_URL : '';
            const safeDbUrl = databaseUrl ? databaseUrl.replace(/:\/\/[^@]*@/, '://***:***@') : '';
            console.log('[api/profile] DATABASE_URL =', safeDbUrl);
            const sample = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$db$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["default"].user.findMany({
                select: {
                    id: true,
                    uid: true,
                    email: true
                },
                take: 3
            }).catch(()=>[]);
            console.log('[api/profile] sample users =', sample);
            return new Response(JSON.stringify({
                error: 'User not found'
            }), {
                status: 404
            });
        }
        return new Response(JSON.stringify({
            user
        }), {
            status: 200
        });
    } catch (error) {
        if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$db$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isPrismaDbUnavailable"])(error)) {
            return new Response(JSON.stringify({
                error: 'Database unavailable'
            }), {
                status: 503
            });
        }
        return new Response(JSON.stringify({
            error: 'Failed to fetch profile'
        }), {
            status: 500
        });
    }
}
async function PUT(request) {
    const session = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$auth$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getServerSession"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$api$2f$auth$2f5b2e2e2e$nextauth$5d2f$route$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["authOptions"]);
    if (!session?.user?.id) {
        return new Response(JSON.stringify({
            error: 'Unauthorized'
        }), {
            status: 401
        });
    }
    const sessionId = session?.user?.id != null ? String(session.user.id) : '';
    const sessionUid = session?.user?.uid != null ? String(session.user.uid) : '';
    const sessionEmail = session?.user?.email != null ? String(session.user.email) : '';
    const uniqueKeys = Array.from(new Set([
        sessionId,
        sessionUid
    ].filter(Boolean)));
    console.log('[api/profile PUT] session.user.id =', sessionId);
    console.log('[api/profile PUT] session.user.uid =', sessionUid);
    console.log('[api/profile PUT] session.user.email =', sessionEmail);
    console.log('[api/profile PUT] lookup keys =', uniqueKeys);
    const { name, firstName, lastName, password, phone, address, avatarPath, avatarPosition, bannerPath, bannerPosition, socialLinks, status, bio, isArtist, artistCategory, artistSkills, artistExperience, artistTitle, artistDescription, artistMinPrice, artistRating, artistPortfolio, artistCertifications, artistLanguages } = await request.json();
    if (status !== undefined && ![
        'ONLINE',
        'AWAY',
        'BUSY'
    ].includes(status)) {
        return new Response(JSON.stringify({
            error: 'Invalid status'
        }), {
            status: 400
        });
    }
    if (name !== undefined && typeof name !== 'string') {
        return new Response(JSON.stringify({
            error: 'Invalid name'
        }), {
            status: 400
        });
    }
    if (firstName !== undefined && typeof firstName !== 'string') {
        return new Response(JSON.stringify({
            error: 'Invalid firstName'
        }), {
            status: 400
        });
    }
    if (lastName !== undefined && typeof lastName !== 'string') {
        return new Response(JSON.stringify({
            error: 'Invalid lastName'
        }), {
            status: 400
        });
    }
    if (phone !== undefined && typeof phone !== 'string') {
        return new Response(JSON.stringify({
            error: 'Invalid phone'
        }), {
            status: 400
        });
    }
    if (address !== undefined && typeof address !== 'string') {
        return new Response(JSON.stringify({
            error: 'Invalid address'
        }), {
            status: 400
        });
    }
    if (avatarPath !== undefined && typeof avatarPath !== 'string') {
        return new Response(JSON.stringify({
            error: 'Invalid avatarPath'
        }), {
            status: 400
        });
    }
    if (bannerPath !== undefined && typeof bannerPath !== 'string') {
        return new Response(JSON.stringify({
            error: 'Invalid bannerPath'
        }), {
            status: 400
        });
    }
    if (avatarPosition !== undefined && typeof avatarPosition !== 'string') {
        return new Response(JSON.stringify({
            error: 'Invalid avatarPosition'
        }), {
            status: 400
        });
    }
    if (bannerPosition !== undefined && typeof bannerPosition !== 'string') {
        return new Response(JSON.stringify({
            error: 'Invalid bannerPosition'
        }), {
            status: 400
        });
    }
    if (password !== undefined && typeof password !== 'string') {
        return new Response(JSON.stringify({
            error: 'Invalid password'
        }), {
            status: 400
        });
    }
    let sanitizedSocialLinks;
    if (socialLinks === null || socialLinks === undefined) {
        sanitizedSocialLinks = undefined;
    } else if (!Array.isArray(socialLinks)) {
        // ถ้าไม่ใช่ Array (เช่นเป็น String) ให้ลอง Parse ดู
        try {
            const parsed = typeof socialLinks === 'string' ? JSON.parse(socialLinks) : [];
            sanitizedSocialLinks = Array.isArray(parsed) ? parsed : [];
        } catch (e) {
            sanitizedSocialLinks = [];
        }
    } else {
        sanitizedSocialLinks = socialLinks.map((item)=>{
            const type = typeof item?.type === 'string' ? item.type.trim() : 'link';
            const url = typeof item?.url === 'string' ? item.url.trim() : '';
            return {
                type,
                url
            };
        }).filter((item)=>item.url); // เก็บไว้เฉพาะที่มี URL จริงๆ
    }
    if (password && password.length < 6) {
        return new Response(JSON.stringify({
            error: 'Password too short'
        }), {
            status: 400
        });
    }
    const data = {};
    if (name !== undefined) data.name = name;
    if (firstName !== undefined) data.firstName = firstName;
    if (lastName !== undefined) data.lastName = lastName;
    if (phone !== undefined) data.phone = phone;
    if (address !== undefined) data.address = address;
    if (avatarPath !== undefined) data.avatarPath = avatarPath;
    if (avatarPosition !== undefined) data.avatarPosition = avatarPosition;
    if (bannerPath !== undefined) data.bannerPath = bannerPath;
    if (bannerPosition !== undefined) data.bannerPosition = bannerPosition;
    if (status !== undefined) data.status = status;
    if (sanitizedSocialLinks !== undefined) data.socialLinks = sanitizedSocialLinks;
    if (bio !== undefined) data.bio = bio;
    if (isArtist !== undefined) data.isArtist = isArtist;
    if (artistCategory !== undefined) data.artistCategory = artistCategory;
    if (artistSkills !== undefined) data.artistSkills = artistSkills;
    if (artistExperience !== undefined) data.artistExperience = artistExperience;
    if (artistTitle !== undefined) data.artistTitle = artistTitle;
    if (artistDescription !== undefined) data.artistDescription = artistDescription;
    if (artistMinPrice !== undefined) data.artistMinPrice = artistMinPrice === '' ? null : parseFloat(artistMinPrice);
    if (artistRating !== undefined) data.artistRating = artistRating === '' ? 5.0 : parseFloat(artistRating);
    if (password) {
        const bcrypt = (await __turbopack_context__.A("[project]/node_modules/bcryptjs/index.js [app-route] (ecmascript, async loader)")).default;
        data.password = bcrypt.hashSync(password, 10);
    }
    // 🔥 แก้ไขบัค: แปลง Social Links เป็น String ก่อนบันทึกลง MySQL
    if (sanitizedSocialLinks !== undefined) {
        data.socialLinks = JSON.stringify(sanitizedSocialLinks);
    }
    let updatedUser;
    try {
        const userRecord = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$db$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["default"].user.findFirst({
            where: {
                OR: [
                    ...uniqueKeys.flatMap((key)=>[
                            {
                                id: key
                            },
                            {
                                uid: key
                            }
                        ]),
                    ...sessionEmail ? [
                        {
                            email: sessionEmail
                        }
                    ] : []
                ]
            },
            select: {
                id: true
            }
        });
        if (!userRecord) {
            return new Response(JSON.stringify({
                error: 'User session invalid or user deleted'
            }), {
                status: 404
            });
        }
        const targetId = userRecord.id;
        try {
            updatedUser = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$db$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["default"].user.update({
                where: {
                    id: targetId
                },
                data,
                select: {
                    id: true,
                    uid: true,
                    email: true,
                    name: true,
                    firstName: true,
                    lastName: true,
                    phone: true,
                    address: true,
                    avatarPath: true,
                    avatarPosition: true,
                    bannerPath: true,
                    bannerPosition: true,
                    socialLinks: true,
                    status: true,
                    createdAt: true,
                    bio: true,
                    isArtist: true,
                    artistCategory: true,
                    artistSkills: true,
                    artistExperience: true,
                    artistTitle: true,
                    artistDescription: true,
                    artistMinPrice: true,
                    artistRating: true,
                    artistPortfolios: true
                }
            });
            // 🔥 แปลงกลับเป็น JSON ก่อนส่งคืน Frontend
            if (updatedUser.socialLinks) {
                try {
                    updatedUser.socialLinks = JSON.parse(updatedUser.socialLinks);
                } catch (e) {
                    updatedUser.socialLinks = [];
                }
            }
        } catch (e) {
            if (data.socialLinks !== undefined) {
                const fallbackData = {
                    ...data
                };
                delete fallbackData.socialLinks;
                updatedUser = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$db$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["default"].user.update({
                    where: {
                        id: targetId
                    },
                    data: fallbackData,
                    select: {
                        id: true,
                        uid: true,
                        email: true,
                        name: true,
                        firstName: true,
                        lastName: true,
                        phone: true,
                        address: true,
                        avatarPath: true,
                        avatarPosition: true,
                        bannerPath: true,
                        bannerPosition: true,
                        socialLinks: true,
                        status: true,
                        createdAt: true,
                        bio: true,
                        isArtist: true,
                        artistCategory: true,
                        artistSkills: true,
                        artistExperience: true,
                        artistTitle: true,
                        artistDescription: true,
                        artistMinPrice: true,
                        artistRating: true,
                        artistPortfolios: true
                    }
                });
            } else {
                throw e;
            }
        }
    } catch (e) {
        console.error('Profile update error:', e);
        if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$db$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isPrismaDbUnavailable"])(e)) {
            return new Response(JSON.stringify({
                error: 'Database unavailable'
            }), {
                status: 503
            });
        }
        return new Response(JSON.stringify({
            error: 'Failed to update profile'
        }), {
            status: 500
        });
    }
    return new Response(JSON.stringify({
        user: updatedUser
    }), {
        status: 200
    });
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__c6ebf31a._.js.map