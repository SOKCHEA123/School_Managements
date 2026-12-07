<?php

namespace App\Console\Commands;

use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

#[Signature('app:clear-all-data')]
#[Description('Command description')]
class ClearAllData extends Command
{
    /**
     * Execute the console command.
     */
    public function handle()
    {
        //
    }
}
