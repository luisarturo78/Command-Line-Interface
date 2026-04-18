#!/usr/bin/env node

// 1. IMPORTAMOS NUESTRO ARSENAL.

import { program } from 'commander';
import chalk from 'chalk';
import shell from 'shelljs';
import inquirer from 'inquirer';

// 2. CONFIGURACION DE LA HERRAMIENTA.  

program
    .name('infra-tools')
    .description('Soy una Herramienta CLI automatizo tareas aburridas y repititivas de DevOps')
    .version('1.0.0');

// 3. CREAMOS UN COMANDO" "deploy" despliegue con seguridad.
program
    .command('deploy')
    .description('Despliega la aplicacion en el entorno especificado')
    // Agregamos una bandera obligatoria para eligir el entorno (dev, qa, prod)
    .requiredOption('-e, --env <ambiente>', 'Entorno de despliegue (ej. dev, prod)')
    .action( async (options) => {

        console.log(chalk.blue(`Iniciando proceso de despliegue para el entorno: ${options.env}...`));
        
        // Logica interactiva con inquirer.
        
        if (options.env === 'prod') {
            console.log(chalk.bgRed.white.bold('\n ATENCION! Estas a punto de alterar PRODUCCION. \n'));

            // Lanzamos la pregunta al usuario.
            const respuestas = await inquirer.prompt([
                {
                    type: 'confirm', // Tipo de pregunta: Si o No (Y/N)
                    name: 'estaSeguro', // El nombre de la variable donde se guarda la respuesta
                    message: 'Estas 100% seguro de que deseas continuar con el despliegue?',
                    default: false // Por seguridad, si el usuario presiona Enter por error, es un "No" por defecto. 
                }
            ]);

            if (!respuestas.estaSeguro) {
                console.log(chalk.yellow('Abortando mision. Despliegue cancelado por el usuario.\n'));
                shell.exit(0);
            }

            console.log(chalk.green('Confirmacion aceptada. Procediendo... \n'));
        }

        // Verificacion de dependencias para el despliegue

        if (!shell.which('docker')) {
            console.log(chalk.red('Error: Docker no esta instalado en este sistema'));
            shell.exit(1);
        }

        // Ejecucion simulada
        console.log(chalk.yellow('Empaquetando contenedores...'));
        console.log(chalk.green('Despliegue finalizado con exito.\n'));
    });
    
    // 4. COMANDO 2: CHECK (Diagnostico de salud)
    program
        .command('check')
        .description('Verifica que las herramientas de infraestructura necesarias esten instaladas')
        .action(() => {
            console.log(chalk.blue.bold('\n Iniciando escaneo de infraestructura local...\n'));

            const dependencies = ['git', 'docker', 'node', 'npm'];
            let errores = 0;

            dependencies.forEach((app) => {
                if (shell.which(app)) {
                    console.log(chalk.green(` [✔] ${app} esta instalado`));
                } else {
                    console.log(chalk.red(` [✖] Falta ${app}. Por favor, instalalo.`));
                    errores++;
                }
            });

            console.log('\n---------------------------------------------');

            if(errores === 0) {
                console.log(chalk.green.bold('Tu entorno esta perfecto y listo para trabajar!\n'));

            } else {
                console.log(chalk.red.bold(` Se encontraron ${errores} herramientas faltantes. Resuelve esto antes de continuar.\n`));
            }
        });

        // 5. COMANDO 3: INIT (Creacion de estructura base).

        program
            .command('init')
            .description('Inicializada la estructura base para un nuevo proyecto de infraestructura')
            .action(async () => {
                console.log(chalk.blue.bold('\n Preparando el terreno para un nuevo proyecto...\n'));

                const respuestas = await inquirer.prompt([
                    {
                        type: 'input',
                        name: 'nombreProyecto',
                        message: 'Cual es el nombre de tu nuevo proyecto?',
                        default: 'mi-infraestructura'
                    }
                ]);

                const carpetaDestino = respuestas.nombreProyecto;

                if (shell.test('-d', carpetaDestino)) {
                    console.log(chalk.red(`\n Error: La carpeta "${carpetaDestino}" ya existe. Por favor elige otro nombre.\n`));
                    shell.exit(1);
                }

                console.log(chalk.yellow(`\nCreando estructura en ./${carpetaDestino}...`));

                shell.mkdir('-p', `${carpetaDestino}/src`);
                shell.mkdir('-p', `${carpetaDestino}/config`);
                shell.mkdir('-p', `${carpetaDestino}/tests`);
                shell.mkdir('-p', `${carpetaDestino}/scripts`);

                const configBase = {
                    proyecto: carpetaDestino,
                    version: "1.0.0",
                    entornoDefault: "dev"
                };

                const configString = JSON.stringify(configBase, null, 2);
                shell.echo(configString).to(`${carpetaDestino}/config/settings.json`);
                shell.echo(`#Proyecto: ${carpetaDestino}\n\nEstructura generada automaticamente por infra-tools.`).to(`${carpetaDestino}/README.md`);

                console.log(chalk.green.bold(`\n Proyecto "${carpetaDestino}" inicializado con exito`));
                console.log(chalk.white(` Entra a tu nuevo proyecto ejecutando: `) + chalk.cyan(`cd ${carpetaDestino}\n`));

            });

        // 6. INICIALIZADOR (ESTO SIEMPRE DEBE IR AL FINAL)
        // Toma los argumentos que escribes en la terminal y ejecuta el comando correspondiente.

        program.parse(process.argv);
