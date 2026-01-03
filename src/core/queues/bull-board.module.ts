import { Module, Global } from '@nestjs/common';
import { createBullBoard } from '@bull-board/api';
import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { ExpressAdapter } from '@bull-board/express';
import { Queue } from 'bullmq';
import { CAMPAIGN_QUEUE, MESSAGE_QUEUE } from '@/background/campaigns/campaign.constants';
import { getQueueToken } from '@nestjs/bullmq';
import { BullModule } from '@nestjs/bullmq';
import { BULL_BOARD_ADAPTER } from './queues.constants';


@Global()
@Module({
    imports: [
        BullModule.registerQueue(
            { name: CAMPAIGN_QUEUE },
            { name: MESSAGE_QUEUE },
        ),
    ],
    providers: [
        {
            provide: BULL_BOARD_ADAPTER,
            inject: [
                getQueueToken(CAMPAIGN_QUEUE),
                getQueueToken(MESSAGE_QUEUE),
            ],
            useFactory: (campaignQueue: Queue, messageQueue: Queue) => {
                const serverAdapter = new ExpressAdapter();
                serverAdapter.setBasePath('/admin/queues');

                createBullBoard({
                    queues: [
                        new BullMQAdapter(campaignQueue),
                        new BullMQAdapter(messageQueue),
                    ],
                    serverAdapter,
                });

                return serverAdapter;
            },
        },
    ],
    exports: [BULL_BOARD_ADAPTER, BullModule],
})
export class BullBoardModule { }

