export class AIService {

    constructor() {

        this.session = null;

        this.abortController = null;
    }



    // ========================================================
    // 🔍 CHECK REQUIREMENTS
    // ========================================================
    async checkRequirements() {

        const errors = [];



        // ====================================================
        // 🌐 CHROME
        // ====================================================
        const isChrome =
            !!window.chrome;

        if (!isChrome) {

            errors.push(
                '⚠️ Use Google Chrome.'
            );
        }



        // ====================================================
        // 🧠 LANGUAGE MODEL
        // ====================================================
        if (!('LanguageModel' in self)) {

            errors.push(
                '⚠️ LanguageModel API não disponível.'
            );

            errors.push(
                'Ative: chrome://flags/#prompt-api-for-gemini-nano'
            );

            return errors;
        }



        // ====================================================
        // 📦 AVAILABILITY
        // ====================================================
        const availability =
            await LanguageModel.availability();

        console.log(
            'Language Model Availability:',
            availability
        );



        if (availability === 'unavailable') {

            errors.push(
                '⚠️ Modelo indisponível.'
            );
        }



        if (availability === 'downloading') {

            errors.push(
                '⚠️ Modelo está baixando.'
            );
        }



        return errors.length
            ? errors
            : null;
    }



    // ========================================================
    // 🧠 CREATE SESSION
    // ========================================================
    async* createSession(
        question,
        temperature,
        topK,
        file = null
    ) {

        // ====================================================
        // ⛔ CANCELA ANTERIOR
        // ====================================================
        this.abortController?.abort();

        this.abortController =
            new AbortController();



        // ====================================================
        // 🧹 DESTROY SESSION
        // ====================================================
        try {

            this.session?.destroy();

        } catch { }

        this.session = null;



        // ====================================================
        // 🌡️ LIMIT TEMPERATURE
        // ====================================================
        temperature =
            Math.min(
                2,
                Math.max(
                    0,
                    parseFloat(temperature) || 0.7
                )
            );



        // ====================================================
        // 🔝 LIMIT TOP-K
        // ====================================================
        topK =
            Math.min(
                128,
                Math.max(
                    1,
                    parseInt(topK) || 3
                )
            );



        // ====================================================
        // 📄 FILE
        // ====================================================
        if (file) {

            try {

                let text =
                    await file.text();



                // ============================================
                // ✂️ LIMIT FILE SIZE
                // ============================================
                if (text.length > 3000) {

                    text =
                        text.slice(0, 3000);

                    text +=
                        '\n\n[FILE TRUNCATED]';
                }



                question += `

====================
FILE: ${file.name}
====================

${text}
`;

            } catch (error) {

                console.error(
                    'Erro ao ler arquivo:',
                    error
                );
            }
        }



        // ====================================================
        // ✂️ LIMIT INPUT
        // ====================================================
        const MAX_CHARS = 4000;

        if (question.length > MAX_CHARS) {

            question =
                question.slice(
                    0,
                    MAX_CHARS
                );

            question +=
                '\n\n[PROMPT TRUNCATED]';
        }



        console.log({
            temperature,
            topK,
            inputLength:
                question.length
        });



        // ====================================================
        // 🧠 CREATE MODEL SESSION
        // ====================================================
        this.session =
            await LanguageModel.create({

                temperature,

                topK,

                expectedOutputLanguages: ['pt']
            });



        // ====================================================
        // 🌊 STREAM
        // ====================================================
        const stream =
            await this.session.promptStreaming(

                question,

                {
                    signal:
                        this.abortController.signal
                }
            );



        // ====================================================
        // 🔄 TOKENS
        // ====================================================
        for await (const chunk of stream) {

            if (
                this.abortController.signal.aborted
            ) {
                break;
            }

            yield chunk;
        }
    }



    // ========================================================
    // ⛔ ABORT
    // ========================================================
    abort() {

        this.abortController?.abort();
    }



    // ========================================================
    // 🔍 IS ABORTED
    // ========================================================
    isAborted() {

        return this.abortController?.signal.aborted;
    }
}