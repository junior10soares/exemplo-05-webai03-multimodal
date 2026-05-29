import { AIService } from './services/aiService.js';

import { TranslationService } from './services/translationService.js';

import { View } from './views/view.js';

import { FormController } from './controllers/formController.js';



// ============================================================
// 🚀 MAIN
// ============================================================
(async function main() {

    try {

        // ====================================================
        // 🧠 SERVICES
        // ====================================================
        const aiService =
            new AIService();

        const translationService =
            new TranslationService();

        const view =
            new View();



        // ====================================================
        // 📅 YEAR
        // ====================================================
        view.setYear();



        // ====================================================
        // 🔍 REQUIREMENTS
        // ====================================================
        const errors =
            await aiService.checkRequirements();



        if (errors) {

            view.showError(errors);

            return;
        }



        // ====================================================
        // 🌡️ PARAMS
        // ====================================================
        const params = {

            defaultTemperature: 1,

            minTemperature: 0,

            maxTemperature: 2,

            temperatureStep: 0.1,



            defaultTopK: 3,

            minTopK: 1,

            maxTopK: 128
        };



        // ====================================================
        // 🎛️ INIT UI
        // ====================================================
        view.initializeParameters(
            params
        );



        // ====================================================
        // 🎮 CONTROLLER
        // ====================================================
        const controller =
            new FormController(

                aiService,

                translationService,

                view
            );



        // ====================================================
        // 🎧 EVENTS
        // ====================================================
        controller.setupEventListeners();



        // ====================================================
        // ✅ READY
        // ====================================================
        console.log(
            'Application initialized successfully'
        );



    } catch (error) {

        console.error(error);

        const output =
            document.getElementById('output');

        if (output) {

            output.textContent =
                `Erro: ${error.message}`;
        }
    }

})();